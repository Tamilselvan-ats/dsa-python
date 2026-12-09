const i="https://cdn.jsdelivr.net/pyodide/v0.27.5/full/";let d=null,o=null;async function a(r){return d||o||(o=(async()=>{self.postMessage({type:"status",status:"loading"});const t=r.endsWith("/")?r:`${r}/`,n=await(await import(`${t}pyodide.mjs`)).loadPyodide({indexURL:t});return d=n,self.postMessage({type:"status",status:"ready"}),n})(),o)}const _=`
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
`;self.onmessage=async r=>{const t=r.data;if(t.type==="run")try{const s=await a(t.indexUrl||i);s.globals.set("_pfl_user_code",t.code),s.globals.set("_pfl_stdin",t.stdin??""),s.globals.set("_pfl_tests_json",JSON.stringify(t.tests??[])),s.globals.set("_pfl_max_chars",t.maxOutputChars??4e4),await s.runPythonAsync(_);const n=await s.runPythonAsync("_pfl_execute(_pfl_user_code, _pfl_stdin, _pfl_tests_json, _pfl_max_chars)"),e=JSON.parse(n);self.postMessage({type:"result",id:t.id,stdout:e.stdout,stderr:e.stderr,error:e.error??void 0,truncated:e.truncated,durationMs:e.durationMs,testResults:e.testResults})}catch(s){self.postMessage({type:"result",id:t.id,stdout:"",stderr:"",error:s instanceof Error?`Python runtime initialization/execution error: ${s.message}`:"Unknown Python worker error",durationMs:0,testResults:[]})}};
