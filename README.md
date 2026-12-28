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

## How it works

The browser requests metadata, language byte counts and a recursive default-branch tree directly from GitHub. No backend or analytics. GitHub receives your IP and requested repository name. Only use public repository names.

Suggestions use path patterns for documentation, manifests, entry points and tests. They are hints, not a full dependency analysis. Search matches paths, displays up to 100 results and warns when GitHub truncates large trees. Anonymous API limits apply.

## Development

Run `node test.js` to test parsing, file suggestions, technology clues and folder grouping. The UI uses plain JavaScript, CSS and HTML.

Next steps include repository comparisons.

Built with AI assistance.
