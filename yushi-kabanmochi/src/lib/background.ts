import "server-only";
import { after } from "next/server";

const state = globalThis as unknown as { backgroundTasks?: Set<Promise<void>> };

/**
 * Runs work after the response has been sent, so a slow third party never keeps the
 * visitor waiting. The long-running Node server keeps the task alive; if the process
 * stops first, the delivery sweep picks the work up again from the database.
 */
export function runAfterResponse(name: string, task: () => Promise<void>): void {
  const tasks = (state.backgroundTasks ??= new Set());
  const guarded = async () => {
    try {
      await task();
    } catch (error) {
      console.error(JSON.stringify({ evt: "background_task_failed", task: name, name: error instanceof Error ? error.name : "error" }));
    }
  };
  let promise: Promise<void> | undefined;
  const run = () => {
    promise = guarded();
    tasks.add(promise);
    void promise.finally(() => tasks.delete(promise!));
    return promise;
  };
  try {
    after(run);
  } catch {
    // Outside a request scope (tests, scripts): start now.
    void run();
  }
}

/** Waits for background work started so far. For tests. */
export async function flushBackground(): Promise<void> {
  const tasks = state.backgroundTasks;
  while (tasks && tasks.size > 0) await Promise.all([...tasks]);
}
