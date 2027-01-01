# RepoLens

Find your way through a public GitHub repository before cloning it.

**Try it locally** — Download [the ZIP](https://github.com/808Kaan/RepoLens/archive/refs/heads/main.zip), extract it and open **index.html**. No installation, API key or build step.

1. Paste a GitHub repository URL or select **pallets/flask**.
2. Compare language shares and open a suggested starting file.
3. Search for a folder such as `tests/` to explore examples of how the project works.

## Identify build tools before cloning

Select [808Kaan/EmbedKit](https://github.com/808Kaan/EmbedKit) in the app. Under **Technology clues**, open CMakeLists.txt to see how the C sources are registered. RepoLens checks file names in nested projects, prefers the shallowest match per tool and skips common dependency folders. A match is a clue, not proof of runtime use. No extra API requests are needed.

## Browse folders

Open **Files → Browse folders** and expand a directory with Enter or a click. For EmbedKit, try **src → embedkit.c**. Folder contents render on first expansion and use the existing GitHub response. The tree includes all returned files, even beyond the 100-result search limit. Search always covers the whole listed repository. Analyzing another repository resets the tree.

## Compare two repositories

Analyze **808Kaan/EmbedKit**, select **Compare with another repo**, then choose **pallets/flask**. Compare stars, forks, listed files, technology clues and language percentages side by side. Each language share uses that repository's own byte total. A plus sign marks a truncated tree.

The first result stays in memory until you clear the comparison or reload the page. Further analyses replace the right column. Comparison reuses existing results without additional API calls.

Use **Sort languages** to rank either column by descending share or order languages by name. Sorting uses raw bytes within each repository, so rounding does not hide small differences in rank. Downloaded Markdown follows the selected order. Clearing the comparison restores the original order.

Select **Only shared languages** to focus on languages with detected bytes in both repositories. Percentages still use all code bytes in each repository. For example, if C accounts for 75% of one project and 50% of the other, those figures stay the same even when C is the only shared language. The filter applies to Markdown exports and resets when you clear the comparison.

### Save a comparison

Select **Download Markdown** while two distinct repositories are displayed. The .md file includes links to both repositories, the displayed metrics and a legend for partial results. Paste the table into a GitHub issue or pull request. The browser generates the report locally without contacting GitHub again.

## How it works

The browser requests metadata, language byte counts and a recursive default-branch tree directly from GitHub. No backend or analytics. GitHub receives your IP and requested repository name. Only use public repository names.

Suggestions use path patterns for documentation, manifests, entry points and tests. They are hints, not a full dependency analysis. Search matches paths, displays up to 100 results and warns when GitHub truncates large trees. Anonymous API limits apply.

## Development

Run `node test.js` to test parsing, file suggestions, technology clues, folder grouping, comparison metrics and Markdown export. The UI uses plain JavaScript, CSS and HTML.

Next step: let developers open a technology clue in its containing folder.

Built with AI assistance.
