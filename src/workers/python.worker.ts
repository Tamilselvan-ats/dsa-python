/// <reference lib="webworker" />

export interface WorkerRunRequest {
  type: 'run';
  id: string;
  code: string;
  stdin?: string;
  maxOutputChars?: number;
  tests?: { id: string; description: string; assertionCode: string }[];
}

export interface WorkerTestResult {
  id: string;
  description: string;
  passed: boolean;
  error?: string;
}

export interface WorkerRunResponse {
  type: 'result' | 'status';
  id?: string;
  status?: 'loading' | 'ready';
  stdout?: string;
  stderr?: string;
  error?: string;
  truncated?: boolean;
  durationMs?: number;
  testResults?: WorkerTestResult[];
}

interface PyodideLike {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (name: string, val: unknown) => void;
    delete?: (name: string) => void;
  };
}

const DEFAULT_PYODIDE_INDEX = 'https://cdn.jsdelivr.net/pyodide/v0.27.5/full/';
let pyodideInstance: PyodideLike | null = null;
let loadingPromise: Promise<PyodideLike> | null = null;

async function ensurePyodide(indexUrl: string): Promise<PyodideLike> {
  if (pyodideInstance) return pyodideInstance;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    self.postMessage({ type: 'status', status: 'loading' } satisfies WorkerRunResponse);
    const base = indexUrl.endsWith('/') ? indexUrl : `${indexUrl}/`;
    const pyodideModule = await import(/* @vite-ignore */ `${base}pyodide.mjs`);
    const pyodide: PyodideLike = await pyodideModule.loadPyodide({ indexURL: base });
    pyodideInstance = pyodide;
    self.postMessage({ type: 'status', status: 'ready' } satisfies WorkerRunResponse);
    return pyodide;
  })();

  return loadingPromise;
}

const RUNNER_HARNESS = `
import sys, io, traceback, json, time

def _pfl_execute(user_code, stdin_text, tests_json, max_chars):
    old_stdout, old_stderr, old_stdin = sys.stdout, sys.stderr, sys.stdin
    out_buf = io.StringIO()
    err_buf = io.StringIO()
    sys.stdout = out_buf
    sys.stderr = err_buf
    sys.stdin = io.StringIO(stdin_text or "")

    # Block accidental pyodide.http / js bridge misuse in learner code
    ns = {"__name__": "__main__", "__builtins__": __builtins__}
    err_msg = None
    test_results = []
    t0 = time.perf_counter()
    try:
        compiled = compile(user_code, "<playground>", "exec")
        exec(compiled, ns)
        tests = json.loads(tests_json) if tests_json else []
        for t in tests:
            try:
                exec(compile(t["assertionCode"], f"<test:{t['id']}>", "exec"), ns)
                test_results.append({"id": t["id"], "description": t["description"], "passed": True})
            except AssertionError as ae:
                msg = str(ae) or "Assertion failed"
                test_results.append({"id": t["id"], "description": t["description"], "passed": False, "error": f"AssertionError: {msg}"})
            except Exception as te:
                test_results.append({"id": t["id"], "description": t["description"], "passed": False, "error": f"{type(te).__name__}: {te}"})
    except SyntaxError as se:
        err_msg = f"SyntaxError (line {se.lineno}): {se.msg}"
    except Exception:
        tb_lines = traceback.format_exc().splitlines()
        # Trim harness frame noise for learner clarity
        filtered = [ln for ln in tb_lines if "_pfl_execute" not in ln]
        err_msg = "\\n".join(filtered)
    finally:
        duration_ms = round((time.perf_counter() - t0) * 1000, 2)
        sys.stdout = old_stdout
        sys.stderr = old_stderr
        sys.stdin = old_stdin

    stdout_str = out_buf.getvalue()
    stderr_str = err_buf.getvalue()
    truncated = False
    if len(stdout_str) > max_chars:
        stdout_str = stdout_str[:max_chars] + f"\\n... [Output truncated at {max_chars} characters]"
        truncated = True
    if len(stderr_str) > max_chars:
        stderr_str = stderr_str[:max_chars] + "\\n... [Stderr truncated]"
        truncated = True

    return json.dumps({
        "stdout": stdout_str,
        "stderr": stderr_str,
        "error": err_msg,
        "truncated": truncated,
        "durationMs": duration_ms,
        "testResults": test_results,
    })
`;

self.onmessage = async (event: MessageEvent<WorkerRunRequest & { indexUrl?: string }>) => {
  const msg = event.data;
  if (msg.type !== 'run') return;

  try {
    const py = await ensurePyodide(msg.indexUrl || DEFAULT_PYODIDE_INDEX);
    py.globals.set('_pfl_user_code', msg.code);
    py.globals.set('_pfl_stdin', msg.stdin ?? '');
    py.globals.set('_pfl_tests_json', JSON.stringify(msg.tests ?? []));
    py.globals.set('_pfl_max_chars', msg.maxOutputChars ?? 40000);

    await py.runPythonAsync(RUNNER_HARNESS);
    const rawJson = (await py.runPythonAsync(
      '_pfl_execute(_pfl_user_code, _pfl_stdin, _pfl_tests_json, _pfl_max_chars)',
    )) as string;
    const parsed = JSON.parse(rawJson);
    self.postMessage({
      type: 'result',
      id: msg.id,
      stdout: parsed.stdout,
      stderr: parsed.stderr,
      error: parsed.error ?? undefined,
      truncated: parsed.truncated,
      durationMs: parsed.durationMs,
      testResults: parsed.testResults,
    } satisfies WorkerRunResponse);
  } catch (err) {
    self.postMessage({
      type: 'result',
      id: msg.id,
      stdout: '',
      stderr: '',
      error:
        err instanceof Error
          ? `Python runtime initialization/execution error: ${err.message}`
          : 'Unknown Python worker error',
      durationMs: 0,
      testResults: [],
    } satisfies WorkerRunResponse);
  }
};
