/* Every entry was checked against the GitHub API: author is manav4u, state and
   merge date as listed. The first four on 30 Nov 2026, sqlite-utils on 15 Dec 2026.
   Add new ones only after the same check. */
export type OpenSourceContribution = {
  id: string;
  repo: string;
  repoUrl: string;
  title: string;
  url: string;
  number: number;
  status: "merged" | "open";
  date: string; // ISO date the PR was merged, or opened for open PRs
  summary: string;
};

export const openSourceConfig = {
  title: "Open source",
  intro:
    "A selection of fixes I have sent to projects I use or learn from, not a full count. Merged work first, then open pull requests.",
};

export const openSourceContributions: OpenSourceContribution[] = [
  {
    id: "sqlite-utils-1062",
    repo: "simonw/sqlite-utils",
    repoUrl: "https://github.com/simonw/sqlite-utils",
    title: "Reject a single string passed as statements",
    url: "https://github.com/simonw/sqlite-utils/pull/1062",
    number: 1062,
    status: "merged",
    date: "2026-12-15",
    summary:
      "A single string passed as statements now raises TypeError instead of being split into characters. Credited by name in the 4.4 release notes.",
  },
  {
    id: "pygments-3530",
    repo: "pygments/pygments",
    repoUrl: "https://github.com/pygments/pygments",
    title: "BibTeX: add field-only startinline mode",
    url: "https://github.com/pygments/pygments/pull/3530",
    number: 3530,
    status: "open",
    date: "2026-11-30",
    summary: "An opt-in mode for highlighting BibTeX fields on their own in documentation.",
  },
  {
    id: "guppylang-2507",
    repo: "Quantinuum/guppylang",
    repoUrl: "https://github.com/Quantinuum/guppylang",
    title: "Make qubit finder exhaustive over type variants",
    url: "https://github.com/Quantinuum/guppylang/pull/2507",
    number: 2507,
    status: "merged",
    date: "2026-11-11",
    summary: "Refactor so the qubit finder covers every type variant.",
  },
  {
    id: "guppylang-2517",
    repo: "Quantinuum/guppylang",
    repoUrl: "https://github.com/Quantinuum/guppylang",
    title: "Compile and lower comptime functions with fully qualified names",
    url: "https://github.com/Quantinuum/guppylang/pull/2517",
    number: 2517,
    status: "merged",
    date: "2026-11-11",
    summary: "Fix for comptime functions that were compiled under the wrong name.",
  },
  {
    id: "rapidfuzz-505",
    repo: "rapidfuzz/RapidFuzz",
    repoUrl: "https://github.com/rapidfuzz/RapidFuzz",
    title: "Honor falsey callable processors in cdist and cpdist",
    url: "https://github.com/rapidfuzz/RapidFuzz/pull/505",
    number: 505,
    status: "merged",
    date: "2026-11-09",
    summary: "Processors that evaluate as falsey are now honored instead of silently skipped.",
  },
];
