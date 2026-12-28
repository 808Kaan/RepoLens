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

if (typeof module !== 'undefined') module.exports = {repository, suggestions, stackHints}
