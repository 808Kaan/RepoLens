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

if (typeof module !== 'undefined') module.exports = {repository, suggestions}
