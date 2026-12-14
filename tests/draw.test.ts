import test from "node:test";
import assert from "node:assert/strict";
import { draw, participants } from "../src/draw.ts";
import { createInvitations, unseal } from "../src/links.ts";

test("1 000 žrebovaní dodrží všetky pravidlá pre zadaných osem účastníkov", () => {
  const members = [
    "Lukáš",
    "Ľubo",
    "Justína",
    "Martina",
    "Kristína",
    "Daniel",
    "Lenka",
    "Marek",
  ];
  assert.deepEqual([...participants], members);
  for (let i = 0; i < 1000; i++) {
    const pairs = draw();
    assert.deepEqual(pairs.map((p) => p.giver).sort(), [...members].sort());
    assert.deepEqual(pairs.map((p) => p.recipient).sort(), [...members].sort());
    assert.equal(pairs.find((p) => p.giver === "Ľubo")?.recipient, "Marek");
    assert.equal(pairs.find((p) => p.giver === "Marek")?.recipient, "Daniel");
    for (const { giver, recipient } of pairs) {
      assert.notEqual(giver, recipient);
      assert.ok(
        !pairs.some((p) => p.giver === recipient && p.recipient === giver),
      );
      assert.ok(giver !== "Marek" || recipient !== "Ľubo");
    }
  }
});

test("každý osobný odkaz má vlastný kľúč a obnoví správne žrebovanie z fragmentu", async () => {
  const entries = await createInvitations();
  assert.equal(
    new Set(entries.map((e) => e.fragment.split(".")[1])).size,
    participants.length,
  );
  const assignments = await Promise.all(
    entries.map(async (e) => {
      const url = new URL(e.fragment, "https://santa.example/");
      assert.equal(url.pathname, "/");
      assert.equal(url.search, "");
      const result = await unseal(url.hash);
      assert.equal(result.giver, e.giver);
      if (e.giver === "Ľubo") assert.equal(result.recipient, "Marek");
      if (e.giver === "Marek") assert.equal(result.recipient, "Daniel");
      return result;
    }),
  );
  assert.deepEqual(
    assignments.map((a) => a.recipient).sort(),
    [...participants].sort(),
  );
});

test("neúplný odkaz, zmenený šifrovaný text a cudzí kľúč sa odmietnu", async () => {
  const [a, b] = await createInvitations();
  const parts = a.fragment.split(".");
  const wrongKey = [...parts];
  wrongKey[1] = b.fragment.split(".")[1];
  parts[3] = (parts[3][0] === "A" ? "B" : "A") + parts[3].slice(1);
  for (const invalid of [
    "",
    "#v1",
    "#v2.x.y.z",
    parts.join("."),
    wrongKey.join("."),
  ]) {
    await assert.rejects(() => unseal(invalid));
  }
});
