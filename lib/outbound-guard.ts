/**
 * Who may send a boost note to the public Nostr relays: only the live site. Nobody can take a note back, and
 * other apps count the boosts there. On 2026-12-18 boosts of a local test of a sister site put 28 fake notes
 * on public relays, which read like real ones.
 *
 * Everywhere else (next dev, next start, a preview) a test names a relay of its own, and with none named
 * nothing is sent. No imports: the sister sites copy this file from ITDV-Lightning.
 *
 * Server only. The browser cannot know VERCEL_ENV, so it never sends a note itself: it asks
 * /api/nostr/publish. Assertions: npx tsx scripts/check-boost-payments.ts
 */
export interface OutboundEnv {
  [name: string]: string | undefined;
}

/**
 * Vercel sets VERCEL_ENV on its deployments. On another host, set VERCEL_ENV=production for the live site and
 * nowhere else. NODE_ENV does not tell: it also says "production" for a local build.
 */
export function isLiveSite(env: OutboundEnv): boolean {
  return env.VERCEL_ENV === 'production';
}

/**
 * The relays that a test runs on this machine, with a comma between them:
 * NOSTR_TEST_RELAYS=ws://localhost:7777. Any other address is ignored, so that a wrong
 * value sends no test note to a public relay.
 */
export function testRelaysOf(env: OutboundEnv): string[] {
  return (env.NOSTR_TEST_RELAYS || '')
    .split(',')
    .map((relay) => relay.trim())
    .filter((relay) => /^ws:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?\/?$/i.test(relay));
}

/**
 * The note that a test sends in place of the boost note. Nothing of the boost is in it: no
 * amount, no podcast or song tag, and no link, because indexers count each note that links
 * to a live site. The l and L tags are a NIP-32 label of the note itself, which a relay
 * indexes, so a reader can filter test notes out.
 */
export function testNoteOf(appName: string): { content: string; tags: string[][] } {
  return {
    content: `TEST NOTE, not a real boost\n\nSent by a test of ${appName}.`,
    tags: [['L', 'com.podtards'], ['l', 'test', 'com.podtards'], ['t', 'test']],
  };
}
