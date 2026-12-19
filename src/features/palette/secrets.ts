export type SecretId = "42" | "hire" | "matrix";

export interface SecretEntry {
  id: SecretId;
  label: string;
}

const SECRETS: Record<SecretId, SecretEntry> = {
  "42": { id: "42", label: "42 · don't panic" },
  hire: { id: "hire", label: "hire · send gorkem an email" },
  matrix: { id: "matrix", label: "matrix · accent rain" },
};

const TRIGGERS: Record<string, SecretId> = {
  "42": "42",
  hire: "hire",
  matrix: "matrix",
};

export function secretForQuery(query: string): SecretEntry | null {
  const id = TRIGGERS[query.trim().toLowerCase()];
  return id ? SECRETS[id] : null;
}
