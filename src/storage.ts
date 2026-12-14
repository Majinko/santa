import { participants } from "./draw.ts";
import { participantFromLink, fragmentPattern, type Invitation } from "./links.ts";

export const storageKey = "secret-santa.2026.v3";

export function readInvitations(raw: string): Invitation[] {
  const entries = JSON.parse(raw);
  if (
    !Array.isArray(entries) ||
    entries.length !== participants.length ||
    !participants.every(
      (giver, i) =>
        participantFromLink(entries[i]?.giver) === giver &&
        fragmentPattern.test(entries[i].fragment),
    ) ||
    new Set(entries.map((entry) => entry.fragment)).size !== participants.length
  ) {
    throw new Error("Uložené odkazy sú poškodené.");
  }
  return participants.map((giver, i) => ({ giver, fragment: entries[i].fragment }));
}
