// Realtime is only a notification. Reuse the existing authenticated refresh;
// no new timer, queue, retry of a tool, or execution authority.
export function createQueueWake(isActive, getInFlight, refresh) {
  let running=false;
  let dirty=false;
  return function wakeQueue() {
    if (!isActive()) return;
    dirty=true;
    if (running) return;
    running=true;
    const work=(async()=>{
      const pending=getInFlight();
      if (pending) { try { await pending; } catch { /* existing health/fallback */ } }
      // One immediate and at most one trailing query. A newer notification
      // after the second query remains covered by the existing polling path.
      for (let attempt=0;isActive()&&dirty&&attempt<2;attempt++){
        dirty=false;
        try { await refresh(); } catch { /* existing health/fallback */ }
      }
    })().finally(()=>{running=false;});
    return work;
  };
}
