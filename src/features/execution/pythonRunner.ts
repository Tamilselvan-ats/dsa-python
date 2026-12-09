import type { WorkerRunRequest, WorkerRunResponse, WorkerTestResult } from '../../workers/python.worker';

export interface PythonExecutionResult {
  stdout: string;
  stderr: string;
  error?: string;
  timedOut?: boolean;
  truncated?: boolean;
  durationMs: number;
  testResults: WorkerTestResult[];
}

export type RuntimeStatus = 'idle' | 'loading' | 'ready' | 'running' | 'error';

class PythonRunnerService {
  private worker: Worker | null = null;
  private status: RuntimeStatus = 'idle';
  private listeners = new Set<(status: RuntimeStatus) => void>();

  private setStatus(s: RuntimeStatus) {
    this.status = s;
    this.listeners.forEach((fn) => fn(s));
  }

  subscribeStatus(fn: (status: RuntimeStatus) => void): () => void {
    this.listeners.add(fn);
    fn(this.status);
    return () => {
      this.listeners.delete(fn);
    };
  }

  getStatus(): RuntimeStatus {
    return this.status;
  }

  private getOrCreateWorker(): Worker {
    if (!this.worker) {
      this.worker = new Worker(new URL('../../workers/python.worker.ts', import.meta.url), {
        type: 'module',
      });
    }
    return this.worker;
  }

  terminateWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.setStatus('idle');
  }

  async runPython(options: {
    code: string;
    stdin?: string;
    timeoutMs?: number;
    maxOutputChars?: number;
    tests?: { id: string; description: string; assertionCode: string }[];
  }): Promise<PythonExecutionResult> {
    const timeoutMs = options.timeoutMs ?? 4000;
    const reqId = `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const worker = this.getOrCreateWorker();
    const indexUrl = import.meta.env.VITE_PYODIDE_INDEX_URL as string | undefined;

    if (this.status === 'idle') {
      this.setStatus('loading');
    } else {
      this.setStatus('running');
    }

    return new Promise<PythonExecutionResult>((resolve) => {
      let settled = false;
      let timer: ReturnType<typeof setTimeout> | null = null;

      const cleanup = () => {
        if (timer) clearTimeout(timer);
        worker.removeEventListener('message', onMessage);
        worker.removeEventListener('error', onError);
      };

      const startTimer = () => {
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          cleanup();
          // Terminate hung worker to stop infinite loops cleanly
          this.terminateWorker();
          resolve({
            stdout: '',
            stderr: '',
            timedOut: true,
            error: `Execution timed out after ${timeoutMs}ms (infinite loop or heavy computation). The Python Web Worker was safely terminated.`,
            durationMs: timeoutMs,
            testResults: [],
          });
        }, timeoutMs);
      };

      const onMessage = (ev: MessageEvent<WorkerRunResponse>) => {
        const msg = ev.data;
        if (msg.type === 'status') {
          if (msg.status === 'loading') {
            this.setStatus('loading');
            // Pause strict execution timeout while downloading Pyodide WASM on first load
            if (timer) clearTimeout(timer);
          } else if (msg.status === 'ready') {
            this.setStatus('running');
            startTimer();
          }
          return;
        }
        if (msg.type === 'result' && msg.id === reqId && !settled) {
          settled = true;
          cleanup();
          this.setStatus('ready');
          resolve({
            stdout: msg.stdout ?? '',
            stderr: msg.stderr ?? '',
            error: msg.error,
            truncated: msg.truncated,
            durationMs: msg.durationMs ?? 0,
            testResults: msg.testResults ?? [],
          });
        }
      };

      const onError = (err: ErrorEvent) => {
        if (settled) return;
        settled = true;
        cleanup();
        this.terminateWorker();
        this.setStatus('error');
        resolve({
          stdout: '',
          stderr: '',
          error: `Worker crash recovered: ${err.message || 'Unknown worker failure'}`,
          durationMs: 0,
          testResults: [],
        });
      };

      worker.addEventListener('message', onMessage);
      worker.addEventListener('error', onError);

      // If Pyodide is already ready in this worker, start timeout immediately;
      // otherwise give first-load download up to 45s before timing out.
      if (this.status === 'ready' || this.status === 'running') {
        startTimer();
      } else {
        timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          cleanup();
          this.terminateWorker();
          resolve({
            stdout: '',
            stderr: '',
            timedOut: true,
            error: 'Pyodide runtime failed to initialize within 45s. Check your network connection or CDN URL.',
            durationMs: 45000,
            testResults: [],
          });
        }, 45000);
      }

      const payload: WorkerRunRequest & { indexUrl?: string } = {
        type: 'run',
        id: reqId,
        code: options.code,
        stdin: options.stdin,
        maxOutputChars: options.maxOutputChars ?? 40000,
        tests: options.tests,
        indexUrl,
      };
      worker.postMessage(payload);
    });
  }
}

export const pythonRunner = new PythonRunnerService();
