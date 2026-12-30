const archive = document.querySelector('.supply-archive')
const controls = archive.querySelector('.archive-controls')
const search = controls.querySelector('input')
const regionSelect = controls.querySelector('select')
const clearFilter = controls.querySelector('button')
const groups = [...archive.querySelectorAll('details')]
const statusLine = archive.querySelector('.search-status')
const normalize = text => text.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'')
const entries = groups.map(group => ({
  group,
  expanded: group.open,
  count: group.querySelector('summary span'),
  rows: [...group.querySelectorAll('article')].map(row => ({
    row,
    text: normalize([group.querySelector('summary').firstChild.textContent, row.textContent, row.dataset.location].join(' '))
  }))
}))
controls.hidden = false
function filterArchive(){
  const terms = search.value.split(/\s+/).map(normalize).filter(Boolean)
  const region = regionSelect.value
  const filtered = Boolean(region || terms.length)
  let total = 0
  for (const {group,count,rows,expanded} of entries){
    let matches = 0
    for (const {row,text} of rows){
      row.hidden = (region && row.dataset.region !== region) || !terms.every(term => text.includes(term))
      if (!row.hidden) matches++
    }
    group.hidden = !matches
    group.open = filtered ? matches > 0 : expanded
    count.textContent = matches
    total += matches
  }
  clearFilter.hidden = !filtered
  statusLine.textContent = !filtered ? '' : total ? 'Найдено проектов — ' + total : 'Ничего не найдено. Измените направление или запрос.'
}
function rememberRegion() {
  const url = new URL(location.href)
  if (regionSelect.value) url.searchParams.set('region', regionSelect.value)
  else url.searchParams.delete('region')
  if (/^#(project-|y\d)/.test(url.hash)) url.hash = 'archive'
  history.replaceState(history.state, '', url)
}
function resetArchive(){
  search.value = ''
  regionSelect.value = ''
  filterArchive()
}
search.addEventListener('input', filterArchive)
regionSelect.addEventListener('change', () => {
  filterArchive()
  rememberRegion()
})
clearFilter.addEventListener('click', () => {
  resetArchive()
  rememberRegion()
  regionSelect.focus({preventScroll:true})
})
function revealProject(){
  const target = document.getElementById(location.hash.slice(1))
  if (!target || !archive.contains(target)) return
  const group = target.closest('details')
  if (group){
    if (search.value || regionSelect.value){
      resetArchive()
      const url = new URL(location.href)
      url.searchParams.delete('region')
      history.replaceState(history.state, '', url)
    }
    group.open = true
  }
  target.scrollIntoView()
}
function restoreArchive(){
  regionSelect.value = new URL(location.href).searchParams.get('region') || ''
  if (regionSelect.selectedIndex < 0) regionSelect.value = ''
  filterArchive()
  revealProject()
}
window.addEventListener('hashchange',revealProject)
window.addEventListener('popstate',restoreArchive)
document.querySelectorAll('.supply a[href^="#"]').forEach(link => {
  link.addEventListener('click',() => {
    if (link.hash === '#archive'){
      resetArchive()
      rememberRegion()
    }
    if (location.hash === link.hash) revealProject()
  })
})
restoreArchive()
