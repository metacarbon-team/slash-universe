/* Shared timeline for the card tiles: 02-card-flip (the card) and 03-card-select (the "New Physical Card" picker).
 *
 * Both frames compute their state from the same wall clock (Date.now() - epoch), so they stay in step even when
 * the browser throttles one of them. The flip frame owns the epoch and broadcasts it on the page's channel
 * (FX.bus); the picker adopts it, and keeps its own epoch when it runs alone.
 *
 * Loop: gold front → silver front → black front (cardholder name is typed) → black back → gold front …
 * Every step is a half turn, so only the black card shows its back.
 */
(function () {
  const TURN = 1300;
  const SEQ = [
    { m: 'gold',   side: 'front', hold: 2000 },
    { m: 'silver', side: 'front', hold: 2000 },
    { m: 'black',  side: 'front', hold: 2700 },   // the name is typed during this hold
    { m: 'black',  side: 'back',  hold: 2000 },
  ];
  const START = [];
  let acc = 0;
  for (const s of SEQ) { START.push(acc); acc += s.hold + TURN; }
  const LOOP = acc;

  // Where we are at loop time t: step i, whether resting ('hold') or turning onto the next step ('turn'), and progress p
  function at(t) {
    const lt = ((t % LOOP) + LOOP) % LOOP;
    let i = SEQ.length - 1;
    while (i > 0 && START[i] > lt) i--;
    const local = lt - START[i], s = SEQ[i];
    const turning = local >= s.hold;
    return {
      lt, i, step: s, next: SEQ[(i + 1) % SEQ.length], nextIndex: (i + 1) % SEQ.length,
      phase: turning ? 'turn' : 'hold',
      p: turning ? (local - s.hold) / TURN : local / s.hold,
      local,
    };
  }
  const turnStart = (i) => START[i] + SEQ[i].hold;     // loop time at which step i starts turning onto step i+1

  // The cardholder's legal name, typed while the black front rests (times relative to that step's start)
  const NAME = { text: 'Bessie Cooper', at: 750, perChar: 75 };

  window.ShowcaseSeq = { SEQ, TURN, START, LOOP, at, turnStart, NAME };
})();
