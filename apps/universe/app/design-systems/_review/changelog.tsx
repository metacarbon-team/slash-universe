// A system's changelog, from its CHANGELOG.md and pending changesets (by way of
// changelog.generated.json): the changelog page's releases, and the short history at the end of
// each entry page. Every line names the entries it changed, so each name links to its page. Each
// system's route tree makes its own with makeChangelog().

import Link from "next/link";
import { Badge, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@slash-universe/internal-app";
import { Text, type Entry, type Group, type Review } from "./review";

type Bump = "major" | "minor" | "patch";
type Change = { bump: Bump; names: string[]; text: string; commit?: string };
type ChangelogData = {
  unreleased: { next: string; bump: Bump; changes: Change[] } | null;
  releases: Array<{ version: string; date: string | null; bump: Bump | null; changes: Change[] }>;
};

const BUMPS: Bump[] = ["major", "minor", "patch"];

/** What each part of a release is called on the page: a major lists what breaks first. */
const GROUP_TITLE: Record<Bump, string> = { major: "What breaks", minor: "New", patch: "Fixes" };

/** A release as the page shows it; pending changesets are the first one, "Unreleased". */
export type ReleaseView = {
  id: string;
  title: string;
  /** The date, or why there's none. */
  note: string;
  bump: Bump | null;
  changes: Change[];
};

const DATE = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const formatDate = (date: string) => DATE.format(new Date(`${date}T00:00:00Z`));

/** The anchor of a release on the changelog page, like release-0-1-0. */
const releaseId = (version: string) => `release-${version.replaceAll(".", "-")}`;

export function makeChangelog({ BASE, CHANGELOG_HREF, entries, GROUPS, hrefFor }: Review, changelog: ChangelogData) {
  const RELEASES: ReleaseView[] = [
    ...(changelog.unreleased
      ? [{ id: "unreleased", title: "Unreleased", note: `Next: ${changelog.unreleased.next}`, bump: changelog.unreleased.bump, changes: changelog.unreleased.changes }]
      : []),
    ...changelog.releases.map((r) => ({
      id: releaseId(r.version),
      title: r.version,
      note: r.date ? formatDate(r.date) : "Not released yet",
      bump: r.bump,
      changes: r.changes,
    })),
  ];

  // ---- Names to pages -----------------------------------------------------------------

  /** Entries a line can name: everything with a page, not tokens or themes (ds:check agrees). */
  // An entry's past names (metadata.aliases) lead to it too: lines written before a rename keep them.
  const byName = new Map(
    entries
      .filter((e) => e.kind !== "token" && e.kind !== "theme")
      .flatMap((e) => [e.name, ...(e.metadata?.aliases ?? [])].map((name) => [name, e] as const)),
  );
  const groupOf = (e: Entry) => (Object.keys(GROUPS) as Group[]).find((g) => GROUPS[g].some((x) => x.id === e.id));

  /** An entry's page: the system's overview, its own page, or the page of the entry it's filed with. */
  function pageOf(entry: Entry): string | null {
    if (entry.kind === "system") return BASE;
    const group = groupOf(entry);
    if (group) return hrefFor(group, entry.id);
    const host = entries.find((e) => e.file === entry.file && groupOf(e));
    return host ? hrefFor(groupOf(host)!, host.id) : null;
  }

  /** Every changelog line that names an entry, newest first, with the release it's in. */
  function historyFor(entry: Entry) {
    const names = [entry.name, ...(entry.metadata?.aliases ?? [])];
    return RELEASES.flatMap((release) =>
      release.changes.filter((c) => c.names.some((n) => names.includes(n))).map((change) => ({ release, change })),
    );
  }

  // ---- Parts --------------------------------------------------------------------------

  function EntryLinks({ names }: { names: string[] }) {
    return (
      <span className="flex flex-col items-start gap-0.5">
        {names.map((name) => {
          const entry = byName.get(name);
          const href = entry ? pageOf(entry) : null;
          return href ? (
            <Link key={name} href={href} className="text-label-14-medium text-primary underline-offset-3 hover:underline">
              {name}
            </Link>
          ) : (
            <span key={name} className="text-label-14-medium">
              {name}
            </span>
          );
        })}
      </span>
    );
  }

  /** One part of a release as a bare table: the entries each line names, then the line. */
  function Changes({ label, changes }: { label: string; changes: Change[] }) {
    return (
      <Table aria-label={label} bare verticalAlign="baseline">
        <TableHeader visuallyHidden>
          <TableColumn isRowHeader>Entries</TableColumn>
          <TableColumn>Change</TableColumn>
        </TableHeader>
        <TableBody>
          {changes.map((c, i) => (
            <TableRow key={i} id={String(i)}>
              {/* The width sits on the cells: a hidden header's cells take none, and every table on the page lines up. */}
              <TableCell className="w-36 @3xl:w-44">
                <EntryLinks names={c.names} />
              </TableCell>
              <TableCell className="text-body-14 whitespace-pre-line">
                <Text>{c.text}</Text>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  /**
   * A release on the changelog page: its number, date and bump, then its lines, what breaks first.
   * Where the page is wide enough, the number sits beside the lines and stays in view while they scroll.
   */
  function ReleaseSection({ release }: { release: ReleaseView }) {
    const groups = BUMPS.filter((b) => release.changes.some((c) => c.bump === b));
    return (
      <section id={release.id} aria-labelledby={`${release.id}-title`} className="@container scroll-mt-6 border-t border-divider-primary pt-6">
        <div className="grid gap-4 @3xl:grid-cols-[10rem_1fr] @3xl:gap-8">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 self-start @3xl:sticky @3xl:top-6 @3xl:flex-col @3xl:items-start">
            <h2 id={`${release.id}-title`} className="text-heading-20-semibold">
              {release.title}
            </h2>
            <span className="text-label-13 text-secondary">{release.note}</span>
            {release.bump ? <Badge tone={release.bump === "major" ? "warning" : "neutral"}>{release.bump}</Badge> : null}
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            {groups.map((b) => (
              <div key={b} className="flex flex-col gap-1">
                <h3 className="text-label-14-medium text-secondary">{GROUP_TITLE[b]}</h3>
                <Changes label={`${release.title}: ${GROUP_TITLE[b].toLowerCase()}`} changes={release.changes.filter((c) => c.bump === b)} />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  /** An entry's short history, for the end of its page: the lines that name it, by release. */
  function History({ entry }: { entry: Entry }) {
    const rows = historyFor(entry);
    if (!rows.length) return <p className="text-body-14 text-secondary">No changelog line names {entry.name} yet.</p>;
    return (
      <Table aria-label={`${entry.name} changelog`} bare verticalAlign="baseline">
        <TableHeader>
          <TableColumn isRowHeader nowrap className="w-36">
            Version
          </TableColumn>
          <TableColumn>Change</TableColumn>
        </TableHeader>
        <TableBody>
          {rows.map(({ release, change }, i) => (
            // The release shows once, on its first line; the lines under it are its too, with a dashed divider.
            <TableRow key={`${release.id}-${i}`} id={`${release.id}-${i}`} dashed={rows[i - 1]?.release === release}>
              <TableCell>
                {rows[i - 1]?.release !== release ? (
                  <span className="flex flex-col items-start">
                    <Link href={`${CHANGELOG_HREF}#${release.id}`} className="text-label-14-medium text-primary underline-offset-3 hover:underline">
                      {release.title}
                    </Link>
                    <span className="text-label-12 text-tertiary">{release.note}</span>
                  </span>
                ) : (
                  <span className="sr-only">{release.title}</span>
                )}
              </TableCell>
              <TableCell className="text-body-14 whitespace-pre-line">
                {change.bump === "major" ? (
                  <Badge tone="warning" size="sm" className="mr-1.5">
                    breaks
                  </Badge>
                ) : null}
                <Text>{change.text}</Text>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  return { RELEASES, historyFor, ReleaseSection, History };
}
