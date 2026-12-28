const site = new URL('.', document.currentScript.src)
const $ = selector => document.querySelector(selector)
const nav = $('nav')
const menu = $('#menu')
const theme = $('#theme')
const dialog = $('dialog')
const input = dialog.querySelector('input')
const results = $('#results')

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
}
menu.onclick = () => setMenu(!nav.classList.contains('open'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false)
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false)
})
function updateTheme() {
  const dark = document.documentElement.dataset.theme === 'dark'
  theme.setAttribute('aria-pressed', String(dark))
  theme.title = dark ? 'Light mode' : 'Dark mode'
}
theme.onclick = () => {
  const root = document.documentElement
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('theme', root.dataset.theme) } catch {}
  updateTheme()
}
updateTheme()

// Keep previously shared links working after pages move.
function redirectMentorshipLinks() {
  if (document.body.dataset.page === 'bio' && ['#mentors', '#mentees', '#lab'].includes(location.hash)) {
    location.replace('collaborators.html' + location.hash)
  }
}
redirectMentorshipLinks()
window.addEventListener('hashchange', redirectMentorshipLinks)
if (document.body.dataset.page === 'index') {
  const redirects = {
    '#publications':'publications.html', '#projects':'projects.html', '#contact':'contact.html',
    '#certifications':'bio.html#certifications', '#carebridge':'awards.html#carebridge',
    '#dart-vtc':'projects.html#dart-vtc', '#visaqa':'projects.html#visaqa',
    '#bn-vn3s':'projects.html#bn-vn3s', '#assistant':'projects.html#assistant',
    '#retrieval':'projects.html#retrieval'
  }
  const destination = redirects[location.hash]
  if (destination) location.replace(destination)
}

const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
const items = window.portfolioIndex.map(([url, label, text]) => ({
  url, label, body: normalize(label + ' ' + text), title: normalize(label)
}))
function showResults() {
  const query = normalize(input.value.trim()).replace(/\s+/g, ' ')
  const words = query.split(/\s+/)
  const matches = query
    ? items.filter(item => words.every(word => item.body.includes(word)))
    : items.filter(item => !item.url.includes('#') && !/^blog\/./.test(item.url))
  const score = item => {
    if (item.title === query) return 4
    if (item.title.startsWith(query)) return 3
    if (words.every(word => item.title.includes(word))) return 2
    if (item.body.includes(query)) return 1
    return 0
  }
  if (query) matches.sort((a, b) => score(b) - score(a))
  results.replaceChildren()
  for (const item of matches) {
    const link = document.createElement('a')
    link.href = new URL(item.url, site)
    link.textContent = item.label
    link.onclick = () => dialog.close()
    results.append(link)
  }
  if (!matches.length) {
    const empty = document.createElement('p')
    empty.textContent = 'No matches. Try a paper title, a project or a topic.'
    results.append(empty)
  }
  results.scrollTop = 0
}
function openSearch() {
  setMenu(false)
  input.value = ''
  showResults()
  dialog.showModal()
  input.focus()
}
$('#search').onclick = openSearch
dialog.querySelector('button').onclick = () => dialog.close()
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close()
})
input.oninput = showResults
input.onkeydown = event => {
  if (event.key === 'Enter') results.querySelector('a')?.click()
}
document.addEventListener('keydown', event => {
  if (dialog.open) return
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
  if (event.key === '/' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault()
    openSearch()
  }
})
