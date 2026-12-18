#!/usr/bin/env node
// The review loop: cubic reviews a pull request, Claude fixes what it finds,
// cubic reviews the fix, and so on until cubic has nothing open. A commit
// status named "review loop" shows where the loop stands; green means cubic
// has nothing open and the pull request is ready for a person to merge.
//
//   node review-loop.mjs evaluate <pr> [--dispatch]
//       Sets the status for the pull request's head. With --dispatch, starts
//       an autofix round when cubic has open issues and rounds are left.
//   node review-loop.mjs sweep
//       Evaluates every open pull request that isn't settled yet, so
//       threads resolved by hand count.
//   node review-loop.mjs pending <pr>
//       Sets the status to pending: a new head is waiting for cubic.
//   node review-loop.mjs prepare <pr> <sha> <round>
//       Checks the pull request can be fixed, writes cubic's open issues to
//       $RUNNER_TEMP/cubic-issues.md and posts the round's marker comment.
//   node review-loop.mjs resolve <pr> <sha> <round>
//       Replies to each thread Claude answered, resolves the ones it fixed or
//       found not to be an issue, and sets the status again.
//   node review-loop.mjs fail <pr> <sha> <round>
//       Marks the loop stopped after a failed round.
//
// Only pull requests from branches in this repository, by authors with write
// access, take part. Forks never get the status.

import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const token = process.env.GITHUB_TOKEN;
const repoFull = process.env.GITHUB_REPOSITORY;
const [owner, repo] = repoFull.split("/");
const maxRounds = Number(process.env.AUTOFIX_MAX_ROUNDS || 3);

const CONTEXT = "review loop";
const CUBIC = "cubic-dev-ai";
const ROUND_MARKER = "<!-- review-loop:round ";
const STOPPED_MARKER = "<!-- review-loop:stopped -->";
const NEEDS_PERSON = "**Needs a person**";
const LABEL_NO_AUTOFIX = "no autofix";
const LABEL_STOPPED = "autofix stopped";

// DRY_RUN=1 reads for real but only logs what it would write.
const dryRun = Boolean(process.env.DRY_RUN);

async function rest(method, path, body) {
  if (dryRun && method !== "GET") {
    console.log(`[dry run] ${method} ${path} ${JSON.stringify(body ?? {})}`);
    return {};
  }
  const res = await fetch(`https://api.github.com${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      accept: "application/vnd.github+json",
      "x-github-api-version": "2022-11-28",
      ...(body ? { "content-type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    throw new Error(`${method} ${path}: ${res.status} ${await res.text()}`);
  }
  return res.status === 204 ? null : res.json();
}

async function graphql(query, variables) {
  if (dryRun && query.trim().startsWith("mutation")) {
    console.log(`[dry run] ${query.trim().split("(")[0]} ${JSON.stringify(variables)}`);
    return {};
  }
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error(`graphql: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
  }
  return json.data;
}

function output(key, value) {
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
  console.log(`${key}=${value}`);
}

// REST names a bot "name[bot]", GraphQL plain "name"; accept either.
const isBot = (login, name) => login === name || login === `${name}[bot]`;
const isCubic = (login) => isBot(login, CUBIC);
const isActions = (login) => isBot(login, "github-actions");

async function getPull(number) {
  return rest("GET", `/repos/${owner}/${repo}/pulls/${number}`);
}

// Whether the pull request may take part: open, from this repository, and
// opened by someone with write access.
async function eligible(pr) {
  if (pr.state !== "open") return "closed";
  if (pr.head.repo?.full_name !== repoFull) return "from a fork";
  const { permission } = await rest(
    "GET",
    `/repos/${owner}/${repo}/collaborators/${encodeURIComponent(pr.user.login)}/permission`,
  );
  if (!["admin", "maintain", "write"].includes(permission)) return "author can't write";
  return null;
}

async function setStatus(sha, state, description) {
  await rest("POST", `/repos/${owner}/${repo}/statuses/${sha}`, {
    state,
    context: CONTEXT,
    description: description.slice(0, 140),
    target_url: `${process.env.GITHUB_SERVER_URL}/${repoFull}/actions/runs/${process.env.GITHUB_RUN_ID}`,
  });
  console.log(`status ${state}: ${description}`);
}

async function cubicCheck(sha) {
  const { check_runs } = await rest(
    "GET",
    `/repos/${owner}/${repo}/commits/${sha}/check-runs?per_page=100`,
  );
  const runs = check_runs.filter((run) => run.app?.slug === CUBIC);
  runs.sort((a, b) => (b.started_at ?? "").localeCompare(a.started_at ?? ""));
  return runs[0] ?? null;
}

// cubic's review threads that are still open, oldest first.
async function openCubicThreads(number) {
  const threads = [];
  let after = null;
  for (;;) {
    const data = await graphql(
      `query($owner: String!, $repo: String!, $number: Int!, $after: String) {
        repository(owner: $owner, name: $repo) {
          pullRequest(number: $number) {
            reviewThreads(first: 100, after: $after) {
              pageInfo { hasNextPage endCursor }
              nodes {
                id isResolved isOutdated path line
                comments(first: 1) { nodes { author { login } body url } }
                last: comments(last: 1) { nodes { author { login } body } }
              }
            }
          }
        }
      }`,
      { owner, repo, number, after },
    );
    const page = data.repository.pullRequest.reviewThreads;
    for (const thread of page.nodes) {
      const first = thread.comments.nodes[0];
      const last = thread.last.nodes[0];
      if (!thread.isResolved && first && isCubic(first.author?.login)) {
        // A thread autofix answered "needs a person" waits for one: later
        // rounds leave it alone.
        const waiting =
          isActions(last?.author?.login) && last.body?.startsWith(NEEDS_PERSON);
        threads.push({ ...thread, body: first.body, url: first.url, waiting });
      }
    }
    if (!page.pageInfo.hasNextPage) break;
    after = page.pageInfo.endCursor;
  }
  return threads;
}

async function listComments(number) {
  const all = [];
  for (let page = 1; ; page++) {
    const batch = await rest(
      "GET",
      `/repos/${owner}/${repo}/issues/${number}/comments?per_page=100&page=${page}`,
    );
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

// Rounds are counted from the marker comment each round posts, so a round
// counts whatever Claude did or failed to do in it. Only rounds since the
// loop last stopped count: removing "autofix stopped" gives a fresh budget.
async function roundsUsed(number) {
  const comments = (await listComments(number)).filter((c) => isActions(c.user?.login));
  let lastStop = -1;
  comments.forEach((c, i) => {
    if (c.body?.includes(STOPPED_MARKER)) lastStop = i;
  });
  return comments.slice(lastStop + 1).filter((c) => c.body?.includes(ROUND_MARKER)).length;
}

// Adding a label that doesn't exist yet creates it; a failure here shouldn't
// keep the stop comment from being posted.
async function addLabel(number, name) {
  try {
    await rest("POST", `/repos/${owner}/${repo}/issues/${number}/labels`, { labels: [name] });
  } catch (error) {
    console.error(`couldn't add label "${name}": ${error.message}`);
  }
}

async function comment(number, body) {
  await rest("POST", `/repos/${owner}/${repo}/issues/${number}/comments`, { body });
}

async function stop(pr, why) {
  const sha = pr.head.sha;
  await setStatus(sha, "failure", why);
  const labels = pr.labels.map((l) => l.name);
  if (!labels.includes(LABEL_STOPPED)) await addLabel(pr.number, LABEL_STOPPED);
  const comments = await listComments(pr.number);
  const already = comments.some(
    (c) => c.user?.login === "github-actions[bot]" && c.body?.includes(STOPPED_MARKER) && c.body.includes(sha),
  );
  if (!already) {
    await comment(
      pr.number,
      `${STOPPED_MARKER}\nThe review loop stopped at ${sha.slice(0, 7)}: ${why}\n\n` +
        `Fix or answer the open threads by hand, then resolve them; the loop checks again within 15 minutes. ` +
        `To give autofix more rounds, remove the "${LABEL_STOPPED}" label and push.`,
    );
  }
}

async function evaluate(number, { dispatch }) {
  const pr = await getPull(number);
  const skip = await eligible(pr);
  if (skip) {
    console.log(`#${number} skipped: ${skip}`);
    output("action", "skip");
    return;
  }
  const sha = pr.head.sha;
  const labels = pr.labels.map((l) => l.name);

  const check = await cubicCheck(sha);
  if (!check || check.status !== "completed") {
    await setStatus(sha, "pending", "Waiting for cubic to review this commit");
    output("action", "wait");
    return;
  }
  if (!["success", "neutral"].includes(check.conclusion)) {
    await setStatus(sha, "failure", `cubic's review ended ${check.conclusion ?? "without a result"}`);
    output("action", "manual");
    return;
  }

  const open = await openCubicThreads(number);
  if (open.length === 0) {
    await setStatus(sha, "success", "cubic has no open issues");
    output("action", "done");
    return;
  }

  const plural = (n) => (n === 1 ? "" : "s");
  const issues = `${open.length} open cubic issue${plural(open.length)}`;
  const fixable = open.filter((t) => !t.waiting);
  if (fixable.length === 0) {
    await setStatus(sha, "failure", `${issues} need${open.length === 1 ? "s" : ""} a person`);
    output("action", "manual");
    return;
  }
  if (labels.includes(LABEL_NO_AUTOFIX)) {
    await setStatus(sha, "failure", `${issues}; autofix is off for this pull request`);
    output("action", "manual");
    return;
  }
  if (labels.includes(LABEL_STOPPED)) {
    await setStatus(sha, "failure", `${issues}; autofix stopped earlier`);
    output("action", "manual");
    return;
  }

  const used = await roundsUsed(number);
  if (used >= maxRounds) {
    await stop(pr, `${issues} after ${used} autofix round${used === 1 ? "" : "s"}`);
    output("action", "stopped");
    return;
  }

  const round = used + 1;
  await setStatus(
    sha,
    "pending",
    `Autofix round ${round} of ${maxRounds}: fixing ${fixable.length} cubic issue${plural(fixable.length)}`,
  );
  output("action", "fix");
  output("round", String(round));
  output("sha", sha);
  if (dispatch) {
    const ref = (await rest("GET", `/repos/${owner}/${repo}`)).default_branch;
    await rest("POST", `/repos/${owner}/${repo}/actions/workflows/autofix.yml/dispatches`, {
      ref,
      inputs: { pr: String(number), sha, round: String(round) },
    });
    console.log(`dispatched autofix round ${round} for #${number} at ${sha}`);
  }
}

async function sweep() {
  const pulls = [];
  for (let page = 1; ; page++) {
    const batch = await rest("GET", `/repos/${owner}/${repo}/pulls?state=open&per_page=100&page=${page}`);
    pulls.push(...batch);
    if (batch.length < 100) break;
  }
  for (const pr of pulls) {
    if (pr.draft || pr.head.repo?.full_name !== repoFull) continue;
    // Settled heads stay settled; only re-check ones still waiting on something.
    const { statuses } = await rest("GET", `/repos/${owner}/${repo}/commits/${pr.head.sha}/status`);
    const mine = statuses.find((s) => s.context === CONTEXT);
    if (mine?.state === "success") continue;
    try {
      await evaluate(pr.number, { dispatch: true });
    } catch (error) {
      console.error(`#${pr.number}: ${error.message}`);
    }
  }
}

async function pending(number) {
  const pr = await getPull(number);
  const skip = await eligible(pr);
  if (skip) return console.log(`#${number} skipped: ${skip}`);
  await setStatus(pr.head.sha, "pending", "Waiting for cubic to review this commit");
}

async function prepare(number, sha, round) {
  const pr = await getPull(number);
  const skip = await eligible(pr);
  if (skip) {
    console.log(`#${number} skipped: ${skip}`);
    return output("go", "false");
  }
  if (pr.head.sha !== sha) {
    console.log(`#${number} moved on to ${pr.head.sha}; this round was for ${sha}`);
    return output("go", "false");
  }
  const labels = pr.labels.map((l) => l.name);
  if (labels.includes(LABEL_NO_AUTOFIX) || labels.includes(LABEL_STOPPED)) {
    console.log(`#${number} has autofix off`);
    return output("go", "false");
  }
  if (Number(round) > maxRounds || Number(round) !== (await roundsUsed(number)) + 1) {
    console.log(`round ${round} isn't the next allowed round for #${number}`);
    return output("go", "false");
  }
  const open = (await openCubicThreads(number)).filter((t) => !t.waiting);
  if (open.length === 0) {
    console.log("no open cubic threads for autofix");
    return output("go", "false");
  }

  const parts = open.map((t, i) => {
    // cubic appends a block of instructions for agents; the issue itself is
    // the text before it.
    const text = t.body
      .replace(/<!--[\s\S]*?-->/g, "")
      .split(/<details>/)[0]
      .trim();
    return [
      `## Issue ${i + 1}`,
      `thread_id: ${t.id}`,
      `file: ${t.path}${t.line ? `:${t.line}` : ""}${t.isOutdated ? " (outdated: the line has changed since)" : ""}`,
      "",
      text,
    ].join("\n");
  });
  writeFileSync(join(process.env.RUNNER_TEMP, "cubic-issues.md"), parts.join("\n\n") + "\n");
  writeFileSync(
    join(process.env.RUNNER_TEMP, "cubic-threads.json"),
    JSON.stringify(open.map((t) => t.id)),
  );

  await comment(
    number,
    `${ROUND_MARKER}${round} -->\nAutofix round ${round} of ${maxRounds}: Claude is looking at ${open.length} open cubic issue${open.length === 1 ? "" : "s"} on ${sha.slice(0, 7)}. ` +
      `[Run](${process.env.GITHUB_SERVER_URL}/${repoFull}/actions/runs/${process.env.GITHUB_RUN_ID})`,
  );
  output("go", "true");
  output("head_ref", pr.head.ref);
  output("count", String(open.length));
}

const DECISION_TEXT = {
  fixed: "Fixed",
  not_an_issue: "Not an issue",
  needs_human: NEEDS_PERSON.replaceAll("*", ""),
};

async function resolve(number, sha, round) {
  const raw = process.env.STRUCTURED_OUTPUT || "";
  let answers = [];
  try {
    answers = JSON.parse(raw).threads ?? [];
  } catch {
    console.log("Claude gave no structured answer");
  }
  // "Fixed" only counts when Claude pushed: without a new head, a fixed
  // thread stays open and the round stops below.
  const pushed = (await getPull(number)).head.sha !== sha;
  const asked = new Set(
    JSON.parse(readFileSync(join(process.env.RUNNER_TEMP, "cubic-threads.json"), "utf8")),
  );

  for (const a of answers) {
    if (!asked.has(a.thread_id)) continue; // only threads this round asked about
    let label = DECISION_TEXT[a.decision];
    if (!label) continue;
    if (a.decision === "fixed" && !pushed) label = "Marked fixed, but no commit was pushed";
    const reason = String(a.reason ?? "").slice(0, 2000);
    await graphql(
      `mutation($id: ID!, $body: String!) {
        addPullRequestReviewThreadReply(input: { pullRequestReviewThreadId: $id, body: $body }) { clientMutationId }
      }`,
      { id: a.thread_id, body: `**${label}** (autofix round ${round}). ${reason}` },
    );
    if ((a.decision === "fixed" && pushed) || a.decision === "not_an_issue") {
      await graphql(
        `mutation($id: ID!) { resolveReviewThread(input: { threadId: $id }) { clientMutationId } }`,
        { id: a.thread_id },
      );
    }
  }

  const pr = await getPull(number);
  if (pr.head.sha === sha) {
    // Nothing was pushed, so cubic won't review again: settle the status now.
    // A thread still open on the same commit is one Claude couldn't settle,
    // so the loop stops rather than spend rounds on it.
    const open = await openCubicThreads(number);
    if (open.length === 0) {
      await setStatus(sha, "success", "cubic has no open issues");
    } else if (open.every((t) => t.waiting)) {
      await setStatus(sha, "failure", `${open.length} cubic issue${open.length === 1 ? "" : "s"} need a person`);
    } else {
      await stop(pr, `autofix round ${round} left ${open.length} cubic issue${open.length === 1 ? "" : "s"} open without an answer`);
    }
  }
  // When Claude pushed, the push sets the status to pending and cubic's
  // review of the new commit moves the loop on.
}

async function fail(number, sha, round) {
  const pr = await getPull(number);
  if (pr.head.sha !== sha || pr.state !== "open") return;
  await stop(pr, `autofix round ${round} failed`);
}

const [cmd, ...args] = process.argv.slice(2);
const dispatch = args.includes("--dispatch");
const [num, sha, round] = args.filter((a) => !a.startsWith("--"));
const number = Number(num);

const commands = {
  evaluate: () => evaluate(number, { dispatch }),
  sweep: () => sweep(),
  pending: () => pending(number),
  prepare: () => prepare(number, sha, round),
  resolve: () => resolve(number, sha, round),
  fail: () => fail(number, sha, round),
};

if (!commands[cmd] || (cmd !== "sweep" && !number)) {
  console.error("usage: review-loop.mjs sweep | evaluate|pending|prepare|resolve|fail <pr> [sha] [round]");
  process.exit(2);
}
await commands[cmd]();
