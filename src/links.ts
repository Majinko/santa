import {
  allowed,
  draw,
  participants,
  type Assignment,
  type Participant,
} from "./draw.ts";

const encode = (buffer: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buffer)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
const decode = (text: string) =>
  Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
    c.charCodeAt(0),
  );

export const fragmentPattern =
  /^#v1\.[A-Za-z0-9_-]{43}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]{24,256}$/;
export type Invitation = { giver: Participant; fragment: string };

export async function seal(assignment: Assignment): Promise<Invitation> {
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt"],
  );
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const plaintext = new TextEncoder().encode(JSON.stringify(assignment));
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    plaintext,
  );
  const raw = await crypto.subtle.exportKey("raw", key);
  return {
    giver: assignment.giver,
    fragment: ["#v1", encode(raw), encode(iv), encode(ciphertext)].join("."),
  };
}

export async function unseal(fragment: string): Promise<Assignment> {
  if (!fragmentPattern.test(fragment)) throw new Error("Neplatný odkaz.");
  const [, raw, nonce, data] = fragment.split(".");
  const key = await crypto.subtle.importKey(
    "raw",
    decode(raw),
    "AES-GCM",
    false,
    ["decrypt"],
  );
  const bytes = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decode(nonce) },
    key,
    decode(data),
  );
  const assignment = JSON.parse(new TextDecoder().decode(bytes));
  if (
    !participants.includes(assignment.giver) ||
    !participants.includes(assignment.recipient) ||
    !allowed(assignment.giver, assignment.recipient)
  )
    throw new Error("Neplatné žrebovanie.");
  return assignment;
}

export const createInvitations = () => Promise.all(draw().map(seal));
