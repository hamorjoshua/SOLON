import { range, zeros, shuffle, ring } from "./util.js";
export const edges = ring;
export function initial(seed = 1) {
  const s = {
    seed,
    cycle: 1,
    pips: 3,
    meter: 0,
    stage: [0, 3, 0, 1, 0, 1, 0],
    scars: zeros(7),
  };
  s.queue = range(12).map((i) => shuffle(range(7), s).slice(0, i < 4 ? 1 : 2));
  return s;
}
export function choices(s) {
  const out = [];
  function plans(start, pins, left, pressure) {
    out.push([...pins, "End cycle"]);
    for (let n = start; n < 7; n++) {
      if (!left) break;
      const actions = ["Quarantine"];
      if (s.stage[n] === 1) actions.push("Suppress");
      if (s.stage[n] === 3 && left >= 2) actions.push("Dampen");
      if (!s.scars[n] && pressure < 2) actions.push("Pressure");
      for (const a of actions)
        plans(
          n + 1,
          [...pins, a + " R" + n],
          left - (a === "Dampen" ? 2 : 1),
          pressure + Number(a === "Pressure"),
        );
    }
  }
  plans(0, [], s.pips, 0);
  return out;
}
const win = (s) => s.stage.every((t) => t <= Math.floor(s.meter / 6));
export function resolve(s, plan) {
  const protectedNodes = [];
  for (const pin of plan.slice(0, -1)) {
    const [a, r] = pin.split(" "),
      n = +r.slice(1);
    if (a === "Quarantine") protectedNodes.push(n);
    if (a === "Pressure") s.meter += 2;
    if (a === "Dampen") s.stage[n] = 1;
    if (a === "Suppress") s.stage[n] = 0;
  }
  if (win(s)) {
    s.result = "Victory";
    return;
  }
  const snapshot = [...s.stage];
  snapshot.forEach((t, i) => {
    if (t !== 3) return;
    if (!s.scars[i]) s.scars[i] = 1;
    else if (!protectedNodes.includes(i)) {
      const k = ring[i].find((j) => !s.scars[j] && !protectedNodes.includes(j));
      if (k !== undefined) s.scars[k] = 1;
    }
  });
  s.stage = snapshot.map((t) => [0, 2, 3, 2][t]);
  for (const n of s.queue.shift()) s.stage[n] = Math.min(3, s.stage[n] + 1);
  s.pips = s.scars[0] ? 2 : 3;
  if (s.scars.filter(Boolean).length >= 4) s.result = "Defeat";
  else if (win(s)) s.result = "Victory";
  else if (s.cycle === 12) s.result = "Defeat";
  else s.cycle++;
}
