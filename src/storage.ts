import { participants } from "./draw";
import { createInvitations, fragmentPattern, type Invitation } from "./links";

export const storageKey = "secret-santa.2026.v3";

export function readInvitations(raw: string): Invitation[] {
  const entries = JSON.parse(raw);
  if (
    !Array.isArray(entries) ||
    entries.length !== participants.length ||
    !participants.every(
      (giver, i) =>
        entries[i]?.giver === giver &&
        fragmentPattern.test(entries[i].fragment),
    ) ||
    new Set(entries.map((entry) => entry.fragment)).size !== participants.length
  ) {
    throw new Error("Uložené odkazy sú poškodené.");
  }
  return entries;
}

export async function invitations(redraw = false) {
  const load = async () => {
    const stored = localStorage.getItem(storageKey);
    if (stored && !redraw) return readInvitations(stored);
    const entries = await createInvitations();
    localStorage.setItem(storageKey, JSON.stringify(entries));
    return entries;
  };
  return navigator.locks ? navigator.locks.request(storageKey, load) : load();
}
