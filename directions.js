const destinations = document.querySelectorAll('.destinations button')
const directionsMap = document.querySelector('#warehouse iframe')
const routeLink = document.querySelector('#warehouse .btn')
const preview = document.querySelector('#warehouse .map-preview')
const activate = preview.querySelector('button')
preview.hidden = false

function loadMap(place) {
  const {point, center, zoom} = place.dataset
  const marker = point.split(',').reverse().join(',')
  const level = Number(zoom) + (preview.clientWidth >= 520 && preview.clientHeight >= 370 ? 1 : 0)
  const params = new URLSearchParams({ll:center, z:level, pt:marker+',pm2blm'})
  directionsMap.src = 'https://yandex.ru/map-widget/v1/?' + params
}

const nearby = new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting)) return
  nearby.disconnect()
  loadMap(document.querySelector('.destinations [aria-pressed="true"]'))
}, {rootMargin:'650px 0px'})
nearby.observe(preview)

function lockMap() {
  directionsMap.inert = true
  activate.hidden = false
}

activate.addEventListener('click', () => {
  activate.hidden = true
  directionsMap.inert = false
  directionsMap.focus({preventScroll:true})
})
document.addEventListener('pointerdown', event => {
  if (!preview.contains(event.target) && activate.hidden) lockMap()
})

for (const place of destinations) {
  place.addEventListener('click', () => {
    if (place.getAttribute('aria-pressed') === 'true') return
    const {point, title} = place.dataset
    for (const item of destinations) item.setAttribute('aria-pressed', String(item === place))
    directionsMap.title = title
    lockMap()
    if (directionsMap.hasAttribute('src')) loadMap(place)
    routeLink.href = 'https://yandex.ru/maps/?' + new URLSearchParams({rtext:'~'+point, rtt:'auto'})
    routeLink.setAttribute('aria-label', 'Построить маршрут — ' + title)
  })
}

function selectDestination() {
  const button = document.getElementById(location.hash.slice(1))
  if (button && button.matches('.destinations button')) button.click()
}
window.addEventListener('hashchange', selectDestination)
window.addEventListener('pageshow', selectDestination)
document.querySelectorAll('.locations a').forEach(link => {
  link.addEventListener('click', () => {
    if (location.hash === link.hash) selectDestination()
  })
})
