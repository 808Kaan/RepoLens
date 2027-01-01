const $ = selector => document.querySelector(selector)
const statusLine = $('[role=status]')
let current
let paths = []
let base

async function read(url, signal) {
  const response = await fetch(url, {signal})
  if (response.status === 404) throw Error('Repository or branch not found. Check that it is public.')
  if ([403, 429].includes(response.status)) throw Error('GitHub limited access. Try again later.')
  if (!response.ok) throw Error('GitHub returned HTTP ' + response.status)
  return response.json()
}

function link(path) {
  const a = document.createElement('a')
  a.href = base + path.split('/').map(encodeURIComponent).join('/')
  a.textContent = path
  return a
}

function renderFolder(container, node) {
  const fragment = document.createDocumentFragment()
  for (const [name, child] of node.folders) {
    const branch = document.createElement('details')
    const label = document.createElement('summary')
    label.textContent = name + '/'
    branch.append(label)
    function expand() {
      if (!branch.open) return
      branch.removeEventListener('toggle', expand)
      renderFolder(branch, child)
    }
    branch.addEventListener('toggle', expand)
    fragment.append(branch)
  }
  for (const path of node.files) {
    const file = link(path)
    file.textContent = path.slice(path.lastIndexOf('/') + 1)
    fragment.append(file)
  }
  container.append(fragment)
}

function resetTree() {
  const tree = $('#tree')
  const contents = $('#branches')
  tree.open = false
  contents.replaceChildren()
  tree.ontoggle = () => {
    if (!tree.open) return
    tree.ontoggle = null
    if (paths.length) renderFolder(contents, folderTree(paths))
    else contents.textContent = 'No files listed.'
  }
}

function filterFiles() {
  const query = $('#filter').value.toLowerCase().trim()
  const matches = paths.filter(p => p.toLowerCase().includes(query))
  $('#count').textContent = 'Showing ' + Math.min(100,matches.length) + ' of ' + matches.length + ' matching files'
  $('#files').replaceChildren(...matches.slice(0,100).map(link))
}

function languages(data) {
  const total = Object.values(data).reduce((x,y) => x+y,0)
  $('#languages').textContent = total ? '' : 'No languages detected.'
  for (const [name,bytes] of Object.entries(data)) {
    const bar = document.createElement('progress')
    bar.max = total
    bar.value = bytes
    bar.setAttribute('aria-label',name)
    $('#languages').append(name + ' · ' + (100*bytes/total).toFixed(1) + '%',bar)
  }
}

async function analyze() {
  current?.abort()
  current = new AbortController()
  const {signal} = current
  $('article').hidden = true
  statusLine.textContent = 'Reading the default branch…'
  try {
    const id = repository($('form input').value)
    const api = 'https://api.github.com/repos/' + id
    const meta = await read(api,signal)
    if (!meta.size && !meta.pushed_at) throw Error('This repository is empty.')
    const [data,tree] = await Promise.all([
      read(api+'/languages',signal),
      read(api+'/git/trees/'+encodeURIComponent(meta.default_branch)+'?recursive=1',signal)
    ])
    if (signal.aborted) return
    paths = tree.tree.filter(f => f.type === 'blob').map(f => f.path)
    const home = 'https://github.com/' + meta.full_name
    base = home + '/blob/' + meta.default_branch.split('/').map(encodeURIComponent).join('/') + '/'
    $('#name').textContent = meta.full_name + ' ↗'
    $('#name').href = home
    $('#description').textContent = meta.description || ''
    $('#stats').textContent = '★ ' + meta.stargazers_count + ' stars · ' + meta.forks_count + ' forks · ' + paths.length + ' files listed'
    const hints = stackHints(paths)
    const stack = $('#stack')
    stack.replaceChildren(...hints.map(([label, path]) => {
      const item = link(path)
      item.textContent = label + ' → ' + path
      return item
    }))
    if (!hints.length) stack.textContent = 'No recognized configuration files in the listed paths.'
    latest = {
      name: meta.full_name, stars: meta.stargazers_count, forks: meta.forks_count,
      files: paths.length, partial: tree.truncated, bytes: data, tools: hints.map(([name]) => name)
    }
    renderComparison()
    languages(data)
    const picks = suggestions(paths)
    $('#start').replaceChildren(...picks.map(link))
    if (!picks.length) $('#start').textContent = 'No common entry points found. Browse files below.'
    $('#filter').value = ''
    resetTree()
    filterFiles()
    statusLine.textContent = tree.truncated ? 'GitHub returned a partial file list. Search covers only listed files.' : ''
    $('article').hidden = false
  } catch (error) {
    if (!signal.aborted) statusLine.textContent = error.message
  }
}
$('form').onsubmit = event => { event.preventDefault(); analyze() }
$('#filter').oninput = filterFiles
document.querySelectorAll('nav button').forEach(button => {
  button.onclick = () => { $('form input').value = button.textContent; analyze() }
})

let baseline, latest
const sharedOnly = $('#shared-only')
function renderComparison() {
  const table = $('#results')
  const same = baseline && baseline.name.toLowerCase() === latest.name.toLowerCase()
  const ready = baseline && !same
  $('#keep').hidden = !!baseline
  $('#clear').hidden = !baseline
  $('#export').hidden = !ready
  $('#sort-control').hidden = $('#shared-control').hidden = !ready
  table.hidden = $('#legend').hidden = !ready
  table.replaceChildren()
  $('#hint').textContent = !baseline ? 'Keep this result, then analyze another repository.' :
    same ? 'Keeping ' + baseline.name + '. Choose a different repository above.' :
      'Comparing against ' + baseline.name + '. Analyze another repository to change the right column.'
  if (!ready) return
  const rows = [['Metric', baseline.name, latest.name], ...comparisonRows(baseline, latest, $('#language-order').value, sharedOnly.checked)]
  rows.forEach((values, i) => {
    const row = table.insertRow()
    values.forEach((value, j) => {
      const cell = document.createElement(i && j ? 'td' : 'th')
      if (!i || !j) cell.scope = i ? 'row' : 'col'
      cell.textContent = value
      row.append(cell)
    })
  })
}
$('#keep').onclick = () => {
  baseline = latest
  renderComparison()
  $('form input').select()
}
$('#clear').onclick = () => {
  $('#language-order').value = 'default'
  sharedOnly.checked = false
  baseline = undefined
  renderComparison()
  $('#keep').focus()
}
$('#export').onclick = () => {
  const report = comparisonMarkdown(baseline, latest, $('#language-order').value, sharedOnly.checked)
  const url = URL.createObjectURL(new Blob([report], {type: 'text/markdown;charset=utf-8'}))
  const download = document.createElement('a')
  download.href = url
  download.download = 'RepoLens-' + [baseline.name, latest.name].join('-vs-').replaceAll('/', '-') + '.md'
  document.body.append(download)
  download.click()
  download.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
$('#language-order').onchange = renderComparison
sharedOnly.onchange = renderComparison
