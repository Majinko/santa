export const participants = [
  "Lukáš",
  "Ľubo",
  "Justína",
  "Martina",
  "Kristína",
  "Daniel",
  "Lenka",
  "Marek",
] as const;
export type Participant = (typeof participants)[number];
export type Assignment = { giver: Participant; recipient: Participant };

export function allowed(giver: Participant, recipient: Participant) {
  return giver !== recipient && !(giver === "Marek" && recipient === "Ľubo");
}

// Rejection sampling avoids modulo bias, including in the Fisher–Yates shuffle.
function randomBelow(limit: number) {
  const cutoff = 2 ** 32 - (2 ** 32 % limit);
  const word = new Uint32Array(1);
  do {
    crypto.getRandomValues(word);
  } while (word[0] >= cutoff);
  return word[0] % limit;
}

const fixed = new Map<Participant, Participant>([
  ["Ľubo", "Marek"],
  ["Marek", "Daniel"],
]);
const reserved = new Set(fixed.values());

export function draw(): Assignment[] {
  while (true) {
    const pool = participants.filter((name) => !reserved.has(name));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = randomBelow(i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    let next = 0;
    const targets = participants.map((giver) => fixed.get(giver) ?? pool[next++]);
    const valid = participants.every(
      (giver, i) =>
        allowed(giver, targets[i]) &&
        targets[participants.indexOf(targets[i])] !== giver,
    );
    if (valid)
      return participants.map((giver, i) => ({ giver, recipient: targets[i] }));
  }
}
