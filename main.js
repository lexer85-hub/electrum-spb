const menu = document.querySelector('header button')
menu.onclick = () => menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') menu.setAttribute('aria-expanded', 'false')
})

const tabs = document.querySelectorAll('.tabs a')
function selectTab() {
  const active = [...tabs].find(tab => tab.hash === location.hash) || tabs[0]
  for (const tab of tabs) {
    document.querySelector(tab.hash).hidden = tab !== active
    if (tab === active) tab.setAttribute('aria-current', 'true')
    else tab.removeAttribute('aria-current')
  }
}
selectTab()
window.addEventListener('hashchange', selectTab)
for (const tab of tabs) tab.onclick = event => {
  event.preventDefault()
  history.replaceState(null, '', tab.hash)
  selectTab()
}

for (const button of document.querySelectorAll('.map')) button.onclick = () => {
  const map = document.createElement('iframe')
  map.title = 'Яндекс Карты'
  map.src = button.dataset.map
  button.replaceWith(map)
}

const video = document.querySelector('video')
if (video) {
  const toggle = document.querySelector('.hero button')
  function status() {
    toggle.textContent = video.paused ? '▶' : 'Ⅱ'
    toggle.setAttribute('aria-label', video.paused ? 'Включить видео' : 'Остановить видео')
  }
  function play() {
    if (!video.src) video.src = video.dataset.src
    video.play().catch(status)
  }
  video.onplay = video.onpause = status
  toggle.onclick = () => video.paused ? play() : video.pause()
  status()
  if (matchMedia('(min-width: 800px) and (prefers-reduced-motion: no-preference)').matches && !navigator.connection?.saveData) {
    window.addEventListener('load', play)
  }
}
