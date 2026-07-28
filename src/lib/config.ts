export const FLATMATES = [
  { slug: "haseeb", name: "Haseeb", role: "admin" as const },
  { slug: "mudassir", name: "Mudassir", role: "member" as const },
  { slug: "adeel", name: "Adeel", role: "member" as const },
  { slug: "talha", name: "Talha", role: "member" as const },
] as const;

export type FlatmateSlug = (typeof FLATMATES)[number]["slug"];

const PASSPHRASE_ENV_KEYS: Record<FlatmateSlug, string> = {
  haseeb: "PASSPHRASE_HASEEB",
  mudassir: "PASSPHRASE_MUDASSIR",
  adeel: "PASSPHRASE_ADEEL",
  talha: "PASSPHRASE_TALHA",
};

export function verifyPassphrase(
  slug: FlatmateSlug,
  passphrase: string
): boolean {
  const envKey = PASSPHRASE_ENV_KEYS[slug];
  const expected = process.env[envKey];
  if (!expected) return false;
  return passphrase === expected;
}

export function getPassphraseHint(slug: FlatmateSlug): string {
  return FLATMATES.find((f) => f.slug === slug)?.name ?? slug;
}
