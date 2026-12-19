const topicBar = document.querySelector('.filters')
const publications = [...document.querySelectorAll('.publications a')]
const topics = [...topicBar.querySelectorAll('button')]
function showTopic(id) {
  let total = 0
  for (const card of publications) {
    card.hidden = id !== '0' && card.dataset.group !== id
    if (!card.hidden) total++
  }
  for (const item of topics) item.setAttribute('aria-pressed', String(item.dataset.filter === id))
  topicBar.querySelector('output').textContent = total + ' из ' + publications.length
}
for (const item of topics) {
  item.addEventListener('click', () => {
    const id = item.dataset.filter
    history.replaceState({topic: id}, '')
    showTopic(id)
  })
}
showTopic(history.state?.topic || '0')
topicBar.hidden = false
