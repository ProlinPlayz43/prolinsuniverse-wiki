// Bug reports for the "Report a bug" page, read from this repo's GitHub issues while the site builds.
//
// - Runs at build time only. In GitHub Actions the workflow passes its built-in GITHUB_TOKEN (never shipped to the
//   page, never in client code); locally it works without a token (GitHub allows 60 unauthenticated calls an hour).
// - Visitors' browsers never call GitHub, so there are no rate limits for readers.
// - Only the issue number, title, mod version, date and status are shown. Report text and logs stay on GitHub.
// - If GitHub can't be reached the build still succeeds and the page says the list is unavailable.
import { REPO } from './links';

export type BugStatus = 'new' | 'working' | 'fixed';

export const STATUS: Record<BugStatus, { label: string; tip: string }> = {
  new: { label: 'Not seen yet', tip: 'Mod creator has not seen this report yet' },
  working: { label: 'Working on a fix', tip: 'Working on a fix' },
  fixed: { label: 'Fixed', tip: 'Fixed' },
};

/** Labels the owner sets on GitHub. Only people with triage/write access to the repo can change labels. */
export const LABELS = {
  bug: 'bug', // added automatically by the issue form; only issues with it are listed
  working: 'status: working on fix',
  fixed: 'status: fixed',
  hide: ['invalid', 'spam', 'duplicate', 'hidden'], // any of these removes an issue from the wiki
};

export interface Bug {
  number: number;
  title: string;
  url: string;
  status: BugStatus;
  version: string | null;
  opened: string; // ISO date
  comments: number;
}

const has = (labels: string[], name: string) => labels.includes(name.toLowerCase());

export function statusOf(issue: { state: string; state_reason?: string | null; labels: string[] }): BugStatus | null {
  const labels = issue.labels.map((l) => l.toLowerCase());
  if (LABELS.hide.some((h) => has(labels, h))) return null;
  // closed as "not planned" / duplicate etc. means it isn't a real open bug: leave it off the wiki
  if (issue.state === 'closed' && issue.state_reason && issue.state_reason !== 'completed') return null;
  if (has(labels, LABELS.fixed) || issue.state === 'closed') return 'fixed';
  if (has(labels, LABELS.working)) return 'working';
  return 'new';
}

/** "### Mod version\n\n0.0.2" in an issue-form body -> "0.0.2" */
function versionFrom(body: string | null): string | null {
  const m = body?.match(/^###\s*Mod version\s*\n+\s*([^\n]+)/im);
  const v = m?.[1]?.trim();
  return v && !/^_?no response_?$/i.test(v) ? v.slice(0, 24) : null;
}

let cache: Promise<{ ok: boolean; bugs: Bug[] }> | null = null;

export function loadBugs() {
  return (cache ??= fetchBugs());
}

async function fetchBugs(): Promise<{ ok: boolean; bugs: Bug[] }> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'prolinsuniverse-wiki-build',
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  const bugs: Bug[] = [];
  try {
    for (let page = 1; page <= 10; page++) {
      const url = `https://api.github.com/repos/${REPO}/issues?state=all&labels=${encodeURIComponent(LABELS.bug)}&per_page=100&page=${page}`;
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(15_000) });
      if (!res.ok) throw new Error(`GitHub API ${res.status}`);
      const data = (await res.json()) as any[];
      for (const i of data) {
        if (i.pull_request) continue;
        const status = statusOf({ state: i.state, state_reason: i.state_reason, labels: (i.labels ?? []).map((l: any) => l.name ?? String(l)) });
        if (!status) continue;
        bugs.push({
          number: i.number,
          title: String(i.title ?? '').replace(/^\s*\[bug\]:\s*/i, '').slice(0, 140) || `Bug #${i.number}`,
          url: i.html_url,
          status,
          version: versionFrom(i.body),
          opened: i.created_at,
          comments: i.comments ?? 0,
        });
      }
      if (data.length < 100) break;
    }
    bugs.sort((a, b) => b.number - a.number);
    return { ok: true, bugs };
  } catch (e) {
    console.warn(`[wiki] bug list unavailable for this build: ${(e as Error).message}`);
    return { ok: false, bugs };
  }
}
