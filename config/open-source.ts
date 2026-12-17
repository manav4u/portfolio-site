/* The feed. Every pull request by manav4u that has been merged into a repository
   he does not own, from 9 Nov 2026 (when regular contribution started) onward.
   Each entry was checked against the GitHub API: author manav4u, state merged,
   and the date is the merge date. Add new ones only after the same check.
   Open pull requests are deliberately not listed. */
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
    "Every pull request of mine that has been merged into a project I don't own, newest first. The feed starts in November 2026, when I began contributing regularly. Open pull requests are not listed.",
};

export const openSourceContributions: OpenSourceContribution[] = [
  {
    id: "markdown-it-py-484",
    repo: "executablebooks/markdown-it-py",
    repoUrl: "https://github.com/executablebooks/markdown-it-py",
    title: "Enforce the reference-definition label limit",
    url: "https://github.com/executablebooks/markdown-it-py/pull/484",
    number: 484,
    status: "merged",
    date: "2026-12-16",
    summary:
      "Reference definitions stop at CommonMark's 999-code-point label limit, so an oversized label stays visible text instead of being swallowed as a definition.",
  },
  {
    id: "sqlite-utils-1062",
    repo: "simonw/sqlite-utils",
    repoUrl: "https://github.com/simonw/sqlite-utils",
    title: "Reject a single string passed as statements",
    url: "https://github.com/simonw/sqlite-utils/pull/1062",
    number: 1062,
    status: "merged",
    date: "2026-12-14",
    summary:
      "add_migration() and append_to_last() raise TypeError for a single string instead of writing one character per line. Credited by name in the 4.4 release notes.",
  },
  {
    id: "libarchive-3985",
    repo: "libarchive/libarchive",
    repoUrl: "https://github.com/libarchive/libarchive",
    title: "Clear the symlink flag when a hardlink is set",
    url: "https://github.com/libarchive/libarchive/pull/3985",
    number: 3985,
    status: "merged",
    date: "2026-12-13",
    summary:
      "Five hardlink setters now clear the symlink flag the way archive_entry_set_hardlink() already did, so archive_entry_symlink() stops returning the hardlink target.",
  },
  {
    id: "rollup-6656",
    repo: "rollup/rollup",
    repoUrl: "https://github.com/rollup/rollup",
    title: "Avoid awaited import cycles when merging small chunks",
    url: "https://github.com/rollup/rollup/pull/6656",
    number: 6656,
    status: "merged",
    date: "2026-11-30",
    summary:
      "Small-chunk merging keeps awaited import edges in the merge-safety graph, so a shared preload helper can't land in a chunk that is still awaiting it. Shipped in 4.69.1, credited in the release notes.",
  },
  {
    id: "asttokens-190",
    repo: "gristlabs/asttokens",
    repoUrl: "https://github.com/gristlabs/asttokens",
    title: "Mark complete import alias token ranges",
    url: "https://github.com/gristlabs/asttokens/pull/190",
    number: 190,
    status: "merged",
    date: "2026-11-26",
    summary:
      "Import aliases now carry complete token ranges, dotted names and optional as clauses included, on Python versions where alias nodes have no positions of their own.",
  },
  {
    id: "returns-2593",
    repo: "dry-python/returns",
    repoUrl: "https://github.com/dry-python/returns",
    title: "Check intermediate pipe steps before Callable coercion",
    url: "https://github.com/dry-python/returns/pull/2593",
    number: 2593,
    status: "merged",
    date: "2026-11-26",
    summary:
      "A Callable annotation can erase the concrete pipe call hook; incompatible intermediate steps are now caught when the pipeline is constructed.",
  },
  {
    id: "ormsgpack-684",
    repo: "ormsgpack/ormsgpack",
    repoUrl: "https://github.com/ormsgpack/ormsgpack",
    title: "Fix carry when rounding datetime offsets",
    url: "https://github.com/ormsgpack/ormsgpack/pull/684",
    number: 684,
    status: "merged",
    date: "2026-11-25",
    summary:
      "Offsets with seconds round before splitting into hours and minutes, so a valid datetime no longer serializes as +05:60.",
  },
  {
    id: "guppylang-2518",
    repo: "Quantinuum/guppylang",
    repoUrl: "https://github.com/Quantinuum/guppylang",
    title: "Coerce values assigned to struct fields",
    url: "https://github.com/Quantinuum/guppylang/pull/2518",
    number: 2518,
    status: "merged",
    date: "2026-11-25",
    summary:
      "Struct field assignments use the existing implicit coercion rules, with the conversion compiled before the destination is updated.",
  },
  {
    id: "guppylang-2535",
    repo: "Quantinuum/guppylang",
    repoUrl: "https://github.com/Quantinuum/guppylang",
    title: "Handle signed divisors in integer division",
    url: "https://github.com/Quantinuum/guppylang/pull/2535",
    number: 2535,
    status: "merged",
    date: "2026-11-24",
    summary:
      "Signed //, % and divmod lower through unsigned magnitudes with floor-division and remainder-sign corrections, including at MIN_INT.",
  },
  {
    id: "filelock-1125",
    repo: "tox-dev/filelock",
    repoUrl: "https://github.com/tox-dev/filelock",
    title: "Account for NetBSD lock capabilities",
    url: "https://github.com/tox-dev/filelock/pull/1125",
    number: 1125,
    status: "merged",
    date: "2026-11-23",
    summary:
      "Three tests no longer assume the symlink refusal and atomic name exchange that NetBSD does not provide.",
  },
  {
    id: "psimodpy-112",
    repo: "tacular-omics/psimodpy",
    repoUrl: "https://github.com/tacular-omics/psimodpy",
    title: "Preserve raw non-term stanzas through export",
    url: "https://github.com/tacular-omics/psimodpy/pull/112",
    number: 112,
    status: "merged",
    date: "2026-11-23",
    summary:
      "Non-term OBO stanzas are kept as raw lines through filtered loads and written back after the terms, so exporting the bundled ontology stops dropping its relationship definitions.",
  },
  {
    id: "guppylang-2534",
    repo: "Quantinuum/guppylang",
    repoUrl: "https://github.com/Quantinuum/guppylang",
    title: "Reject overloads used as higher-order values",
    url: "https://github.com/Quantinuum/guppylang/pull/2534",
    number: 2534,
    status: "merged",
    date: "2026-11-23",
    summary:
      "An overloaded definition loaded as a value reports OverloadHigherOrderError during checking instead of exposing its dummy signature.",
  },
  {
    id: "guppylang-2533",
    repo: "Quantinuum/guppylang",
    repoUrl: "https://github.com/Quantinuum/guppylang",
    title: "Use the unwrapped function for source-file lookup",
    url: "https://github.com/Quantinuum/guppylang/pull/2533",
    number: 2533,
    status: "merged",
    date: "2026-11-23",
    summary:
      "Source-file lookup uses the unwrapped function, matching getsourcelines, so a decorated function's source is not looked up in the wrapper's file.",
  },
  {
    id: "guppylang-2506",
    repo: "Quantinuum/guppylang",
    repoUrl: "https://github.com/Quantinuum/guppylang",
    title: "Check nested modifier arguments in the enclosing unitary context",
    url: "https://github.com/Quantinuum/guppylang/pull/2506",
    number: 2506,
    status: "merged",
    date: "2026-11-20",
    summary:
      "Arguments to a nested control or power modifier are checked in the enclosing unitary context, so an inner dagger no longer cancels the outer one.",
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
    summary:
      "Comptime functions compile under qualified names, so panic traces read stack_traces.comptime.panicking_func instead of a generated __hugr__ name.",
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
    summary:
      "QubitFinder matches every variant of the type union with an assert_never fallback, so a new variant cannot be skipped silently.",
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
    summary:
      "A falsey callable processor is honored by identity rather than truth value in cdist and cpdist, so it is no longer skipped.",
  },
];
