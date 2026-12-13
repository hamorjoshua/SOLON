import {
  caption,
  icon,
  option,
  pick,
  ribbon,
  row,
  track,
  tierGoal,
} from "./pieces.js";
import { map, nodeList } from "./map.js";

export const objective = "Clear threats or reach 18 pressure. Avoid 4 scars.";
export const guide = [
  [
    "Watch the countdown",
    "A region at stage 3 detonates this cycle. Stages 1 and 2 rise by one. Seeds advance the marked regions again.",
  ],
  [
    "Spend pips",
    "Tap a region, then pin an intervention. Dampen R1 first to prevent a scar. Change a pin by tapping the same region again. Each region holds one pin.",
  ],
  [
    "Protect the hub",
    "Detonation scars an intact region. A scarred region spreads another scar to a neighbor. Quarantine stops cascades only. A scar at R0 permanently costs one pip.",
  ],
  [
    "Ease the target",
    "Pressure gives +2 on intact regions up to twice per cycle. At 6 you may leave stage 1, at 12 stages 1 and 2, and at 18 you win. Clear the required stages by cycle 12.",
  ],
];
const count = (s) => s.scars.filter(Boolean).length;
export const stats = (s) => [
  ["Cycle", s.cycle, 12, "hourglass"],
  ["Pressure", s.meter, 18, "gauge"],
  ["Scars", count(s), 4, "heart-crack", count(s) >= 3],
];
export const ending = (s) =>
  s.result === "Victory"
    ? "Your regions meet the pressure target."
    : count(s) >= 4
      ? "Four regions are scarred. Protect the hub to keep all three pips."
      : "You ran out of cycles before reaching the target.";
const actions = [
  ["Suppress", "Stage 1 → 0", "circle-minus"],
  ["Dampen", "Stage 3 → 1", "droplets"],
  ["Quarantine", "Stop cascades", "shield"],
  ["Pressure", "+2 pressure", "gauge"],
];
function order(pins) {
  return [
    ...Object.keys(pins)
      .sort()
      .map((k) => pins[k] + " R" + k),
    "End cycle",
  ];
}
export function view(s, m, d) {
  const pins = d.pins || {},
    target = d.target ?? s.stage.findIndex((x) => x === 3);
  const region = target < 0 ? 0 : target,
    active = pins[region];
  const left =
    s.pips -
    Object.values(pins).reduce((a, x) => a + (x === "Dampen" ? 2 : 1), 0);
  const plans = new Map(m.map((a) => [a.join("|"), a]));
  const possible = (p) => plans.get(order(p).join("|"));
  const grid = map((i) => ({
    body: `<small>R${i}${i === 0 ? " Hub" : ""}</small><b>${s.stage[i]}</b>`,
    style: `${s.stage[i] === 3 ? "hot" : s.stage[i] ? "occupied" : ""} ${s.scars[i] ? "scar" : ""}`,
    label: `R${i}, stage ${s.stage[i]}${s.scars[i] ? ", scarred" : ""}, ${pins[i] || "no pin"}`,
    active: i === region,
    plan: { pins, target: i },
    badge:
      (s.scars[i] ? "×" : "") +
      (pins[i]
        ? icon(actions.find((a) => a[0] === pins[i])[2])
        : s.queue[0].includes(i)
          ? icon("sprout")
          : ""),
  }));
  const bar = ribbon([
    ["Seed", nodeList(s.queue[0], "R"), "sprout"],
    ["Next", nodeList(s.queue[1] || [], "R"), "arrow-right"],
  ]);
  const controls =
    caption(
      "R" +
        region +
        " · Stage " +
        s.stage[region] +
        (s.scars[region] ? " · Scarred" : ""),
      left + " of " + s.pips + " pips left",
    ) +
    track(left, s.pips) +
    `<div class="tiles">${actions
      .map(([a, text, g]) => {
        const changed = { ...pins, [region]: a };
        if (active === a) delete changed[region];
        return pick(
          option(a + " · " + (a === "Dampen" ? 2 : 1), text, g),
          possible(changed) ? { target: region, pins: changed } : null,
          active === a,
        );
      })
      .join("")}</div>` +
    (Object.keys(pins).length
      ? caption("Pinned", "Tap to remove") +
        row(
          ...Object.keys(pins).map((k) => {
            const removed = { ...pins };
            delete removed[k];
            return pick(
              "R" + k + " " + pins[k] + " ×",
              { target: +k, pins: removed },
              false,
              "remove",
            );
          }),
        )
      : `<p class="note">Unused pips expire each cycle.</p>`);
  return {
    board:
      bar +
      grid +
      `<div class="legend">Number = stage · 3 detonates · × scar · ${icon("sprout")} seed</div>`,
    title: "Plan interventions",
    prompt:
      "Tap a region to pin. " +
      tierGoal(s).replace("tier", "stage") +
      " to win.",
    controls,
    action: possible(pins),
    verb: Object.keys(pins).length ? "Resolve cycle" : "End without pins",
  };
}
export function describe(s, a, n) {
  const scars = n.scars.flatMap((v, i) => (v > s.scars[i] ? [i] : []));
  const changes = s.stage.flatMap((v, i) =>
    v !== n.stage[i] ? [`R${i} · Stage ${v} → ${n.stage[i]}`] : [],
  );
  return {
    summary:
      (scars.length ? "Scar at " + nodeList(scars, "R") : "No new scars") +
      " · " +
      n.meter +
      " pressure",
    danger: scars.length > 0,
    details: [
      ...changes,
      `${n.pips} pips per cycle · ${tierGoal(n).replace("tier", "stage")}`,
    ],
  };
}
