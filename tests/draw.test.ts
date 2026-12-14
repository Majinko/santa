import test from "node:test";
import assert from "node:assert/strict";
import { draw, participants } from "../src/draw.ts";
import { createInvitations, unseal } from "../src/links.ts";

test("1 000 žrebovaní dodrží všetky pravidlá pre zadaných osem účastníkov", () => {
  const members = [
    "Lukáš",
    "Ľubo",
    "Justyna",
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

test("pôvodné odkazy zobrazia meno Justyna v oboch rolách", async () => {
  // Synthetic invitations generated with the original spelling.
  const asGiver = "#v1.MKHyhoNeudDJe1I_neTs6lzg0DIQnWw8PZcVNz3Y21w.tjEX68BaR9t64Apw.RCdgUJaxp6QRFrt1ZNwNGInVp15w7NabogBmQbIjrFF0b5DuLDx17T99fe-Qlcmaj8C692Eng0U";
  const asRecipient = "#v1.e7A94wfO2ybie2_OS065bW-oWMy7-gtkR8r0Eii7RTI.OkT_1Q3Yb90zt1QX.1sgEX8BUgeQZDGuk6H0SyViXiaTIWN4H0AJo4hzA1SZB6iO8fwVLZLdxRjzf0-tfREWWjJgEHwIoEg";
  assert.deepEqual(await unseal(asGiver), { giver: "Justyna", recipient: "Lenka" });
  assert.deepEqual(await unseal(asRecipient), { giver: "Lukáš", recipient: "Justyna" });
});

test("obnovenie staršej sady zachová presné fragmenty pri všetkých ôsmich menách", async () => {
  const { readInvitations } = await import("../src/storage.ts");
  const entries = await createInvitations();
  const original = entries.map(({ giver, fragment }) => ({
    giver: giver === "Justyna" ? "Justína" : giver,
    fragment,
  }));
  assert.deepEqual(readInvitations(JSON.stringify(original)), entries);
  assert.throws(() => readInvitations("[]"));
});
