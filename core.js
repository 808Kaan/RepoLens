function repository(input) {
  const path = input.trim().replace(/^(?:https?:\/\/)?github\.com\//i, '')
    .replace(/\/$/, '').replace(/\.git$/i, '')
  if (!/^[\w-]+\/[\w.-]+$/.test(path) || /\/\.{1,2}$/.test(path))
    throw Error('Enter a GitHub URL or owner/repository.')
  return path
}

function suggestions(paths) {
  const rules = [
    /^readme(?:\.\w+)?$/i,
    /^(package\.json|pyproject\.toml|Cargo\.toml|go\.mod|pom\.xml|requirements\.txt)$/i,
    /^(src\/)?(index|main|app|lib|server)\.\w+$/i,
    /^(docs\/|contributing\.)/i,
    /(^|\/)(tests?|spec)\//i
  ]
  const picks = []
  for (const rule of rules) {
    const file = paths.find(p => rule.test(p))
    if (file) picks.push(file)
  }
  return picks
}

const manifests = new Map([
  ['package.json', 'JavaScript package'], ['tsconfig.json', 'TypeScript'],
  ['Cargo.toml', 'Rust'], ['go.mod', 'Go'], ['pom.xml', 'Maven'],
  ['pyproject.toml', 'Python'], ['requirements.txt', 'Python'],
  ['CMakeLists.txt', 'CMake'], ['platformio.ini', 'PlatformIO'],
  ['idf_component.yml', 'ESP-IDF'], ['Dockerfile', 'Docker'],
  ['Gemfile', 'Ruby'], ['composer.json', 'PHP'], ['build.gradle', 'Gradle']
])

function stackHints(paths) {
  const matches = new Map()
  for (const path of paths) {
    const parts = path.split('/')
    const name = parts.pop()
    if (parts.some(dir => ['vendor','node_modules','.venv','dist'].includes(dir))) continue
    const label = manifests.get(name)
    if (!label) continue
    const prev = matches.get(label)
    if (!prev || parts.length < prev.depth)
      matches.set(label, {path, depth: parts.length})
  }
  return Array.from(matches, ([label, item]) => [label, item.path])
}

function folderTree(paths) {
  const root = {folders: new Map(), files: []}
  for (const path of paths) {
    const parts = path.split('/')
    parts.pop()
    let node = root
    for (const name of parts) {
      if (!node.folders.has(name)) node.folders.set(name, {folders: new Map(), files: []})
      node = node.folders.get(name)
    }
    node.files.push(path)
  }
  return root
}

function comparisonRows(left, right, order = 'default', sharedOnly = false) {
  const files = repo => repo.files + (repo.partial ? '+' : '')
  const rows = [
    ['Stars', left.stars, right.stars],
    ['Forks', left.forks, right.forks],
    ['Files listed', files(left), files(right)],
    ['Technology clues', left.tools.join(', ') || '—', right.tools.join(', ') || '—']
  ]
  const languages = new Set([...Object.keys(left.bytes), ...Object.keys(right.bytes)])
  const shares = repo => {
    const total = Object.values(repo.bytes).reduce((sum, n) => sum + n, 0)
    return name => total ? (100 * (repo.bytes[name] || 0) / total).toFixed(1) + '%' : '—'
  }
  const a = shares(left), b = shares(right)
  const ordered = [...languages].filter(name =>
    !sharedOnly || (left.bytes[name] > 0 && right.bytes[name] > 0))
  if (sharedOnly && !ordered.length) rows.push(['No shared languages detected', '—', '—'])
  if (order === 'name') ordered.sort()
  if (order === 'left' || order === 'right') {
    // Within a column the denominator is constant. Compare bytes before rounding.
    const bytes = order === 'left' ? left.bytes : right.bytes
    const size = name => Object.hasOwn(bytes, name) ? bytes[name] : 0
    ordered.sort((x, y) => size(y) - size(x) || x.localeCompare(y, 'en'))
  }
  for (const name of ordered) rows.push([name, a(name), b(name)])
  return rows
}

function comparisonMarkdown(left, right, order, sharedOnly = false) {
  const escapeCell = value => String(value).replace(/[\\|]/g, '\\$&').replace(/[\r\n]+/g, ' ')
  const row = cells => '| ' + cells.map(escapeCell).join(' | ') + ' |'
  const repoLink = repo => '[' + repo.name + '](https://github.com/' + repo.name + ')'
  return [
    '# RepoLens comparison', '',
    row(['Metric', repoLink(left), repoLink(right)]),
    '| --- | --- | --- |',
    ...comparisonRows(left, right, order, sharedOnly).map(row), '',
    ...(sharedOnly ? ['Showing only languages detected in both repositories.', ''] : []),
    'Language shares use detected code bytes per repository. + marks a partial file list. — means no data.', ''
  ].join('\n')
}

if (typeof module !== 'undefined') module.exports = {repository, suggestions, stackHints, folderTree, comparisonRows, comparisonMarkdown}
