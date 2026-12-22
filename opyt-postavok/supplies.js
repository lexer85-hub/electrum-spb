const archive = document.querySelector('.supply-archive')
const search = archive.querySelector('input')
const groups = [...archive.querySelectorAll('details')]
const statusLine = archive.querySelector('.search-status')
const normalize = text => text.toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9]/g,'')
const entries = groups.map(group => ({
  group,
  count: group.querySelector('summary span'),
  rows: [...group.querySelectorAll('article')].map(row => ({
    row, text: normalize(group.querySelector('summary').firstChild.textContent + ' ' + row.textContent)
  }))
}))
search.hidden = false
function filterArchive(){
  const terms = search.value.split(/\s+/).map(normalize).filter(Boolean)
  let total = 0
  for (const {group,count,rows} of entries){
    let matches = 0
    for (const {row,text} of rows){
      row.hidden = !terms.every(term => text.includes(term))
      if (!row.hidden) matches++
    }
    group.hidden = !matches
    group.open = terms.length ? matches > 0 : group === groups[0]
    count.textContent = matches
    total += matches
  }
  statusLine.textContent = !terms.length ? '' : total ? 'Найдено проектов — ' + total : 'Ничего не найдено. Попробуйте другую модель или город.'
}
search.addEventListener('input',filterArchive)
function revealProject(){
  const target = document.getElementById(location.hash.slice(1))
  if (!target || !archive.contains(target)) return
  if (search.value){
    search.value = ''
    filterArchive()
  }
  const group = target.closest('details')
  if (group) group.open = true
  target.scrollIntoView()
}
window.addEventListener('hashchange',revealProject)
document.querySelectorAll('.supply a[href^="#"]').forEach(link => {
  link.addEventListener('click',() => {
    if (location.hash === link.hash) revealProject()
  })
})
if (location.hash) revealProject()
