#!/usr/bin/env node
/* Snapshot of the last 12 months of GitHub contributions, committed as
   src/data/github-activity.json so the site never calls GitHub at runtime
   (no token in the browser, no rate limits, no CSP hole).

   Run:  npm run sync:github
   Auth: GITHUB_TOKEN env var, or a logged-in `gh` CLI.

   Private-repo contributions are only included in the totals if the
   profile has "Include private contributions" turned on — the same rule
   GitHub's own profile graph follows, so nothing here is more than what
   the public profile already shows. */
import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const LOGIN = "goyalvansh4";
const OUT = new URL("../src/data/github-activity.json", import.meta.url);

const token =
  process.env.GITHUB_TOKEN ||
  (() => {
    try { return execSync("gh auth token", { encoding: "utf8" }).trim(); }
    catch { return ""; }
  })();
if (!token) {
  console.error("No GitHub token. Set GITHUB_TOKEN or run `gh auth login`.");
  process.exit(1);
}

const query = `query($login: String!) {
  user(login: $login) {
    repositoriesContributedTo(first: 1, contributionTypes: [COMMIT, PULL_REQUEST, REPOSITORY]) { totalCount }
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { login: LOGIN } }),
});
const json = await res.json();
if (!res.ok || json.errors) {
  console.error("GitHub API error:", JSON.stringify(json.errors ?? json));
  process.exit(1);
}

const user = json.data.user;
const cal = user.contributionsCollection.contributionCalendar;
const days = cal.weeks.flatMap((w) => w.contributionDays);

let longest = 0;
let run = 0;
for (const d of days) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  longest = Math.max(longest, run);
}

const snapshot = {
  login: LOGIN,
  syncedAt: new Date().toISOString().slice(0, 10),
  from: days[0].date,
  to: days[days.length - 1].date,
  total: cal.totalContributions,
  activeDays: days.filter((d) => d.contributionCount > 0).length,
  totalDays: days.length,
  longestStreak: longest,
  reposContributedTo: user.repositoriesContributedTo.totalCount,
  /* One number per day, oldest first — the heatmap rebuilds weeks from
     `from`'s weekday, so dates don't need to be stored 367 times. */
  counts: days.map((d) => d.contributionCount),
};

writeFileSync(OUT, JSON.stringify(snapshot) + "\n");
console.log(
  `Synced ${snapshot.total} contributions, ${snapshot.activeDays}/${snapshot.totalDays} active days, ` +
  `longest streak ${snapshot.longestStreak} (${snapshot.from} → ${snapshot.to})`,
);
