import { currentRuntime, runWithEnv, scheduleWaitUntil } from "@/lib/runtime";

const state = globalThis as unknown as { backgroundTasks?: Set<Promise<void>> };

/**
 * Runs work after the response has been sent, so a slow third party never keeps the
 * visitor waiting. The request's D1 binding is captured now, because the Function
 * clears request state before waitUntil work finishes.
 */
export function runAfterResponse(name: string, task: () => Promise<void>): void {
  const tasks = (state.backgroundTasks ??= new Set());
  const runtime = currentRuntime();
  const guarded = async () => {
    try {
      if (runtime) await runWithEnv(runtime.env, runtime.waitUntil, task);
      else await task();
    } catch (error) {
      console.error(JSON.stringify({ evt: "background_task_failed", task: name, name: error instanceof Error ? error.name : "error" }));
    }
  };
  const promise = guarded();
  tasks.add(promise);
  void promise.finally(() => tasks.delete(promise));
  scheduleWaitUntil(promise);
}

/** Waits for background work started so far. For tests. */
export async function flushBackground(): Promise<void> {
  const tasks = state.backgroundTasks;
  while (tasks && tasks.size > 0) await Promise.all([...tasks]);
}
