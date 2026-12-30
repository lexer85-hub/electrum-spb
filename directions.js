const destinations = document.querySelectorAll('.destinations button')
const directionsMap = document.querySelector('#warehouse iframe')
const routeLink = document.querySelector('#warehouse .btn')
const preview = document.querySelector('#warehouse .map-preview')
const activate = preview.querySelector('button')
const mapImage = activate.querySelector('img')
const officeImage = mapImage.src
preview.hidden = false

function loadMap(place) {
  const {point, center, zoom} = place.dataset
  const marker = point.split(',').reverse().join(',')
  const level = Number(zoom) + (preview.clientWidth >= 520 && preview.clientHeight >= 370 ? 1 : 0)
  const params = new URLSearchParams({ll:center, z:level, pt:marker+',pm2blm'})
  directionsMap.src = 'https://yandex.ru/map-widget/v1/?' + params
}

function lockMap() {
  directionsMap.inert = true
  directionsMap.removeAttribute('src')
  activate.hidden = false
}

activate.addEventListener('click', () => {
  loadMap(document.querySelector('.destinations [aria-pressed="true"]'))
  activate.hidden = true
  directionsMap.inert = false
  directionsMap.focus({preventScroll:true})
})
document.addEventListener('pointerdown', event => {
  if (!preview.contains(event.target) && activate.hidden) lockMap()
})

const share = document.createElement('button')
share.type = 'button'
share.className = 'share-location'
share.textContent = 'Скопировать ссылку на адрес'
const statusMessage = document.createElement('span')
statusMessage.setAttribute('role','status')
routeLink.parentElement.after(share,statusMessage)
share.addEventListener('click', async () => {
  const place = document.querySelector('.destinations [aria-pressed="true"]')
  const url = new URL('/contacts/#'+place.id,location.origin)
  try {
    await navigator.clipboard.writeText(url.href)
    statusMessage.textContent = 'Ссылка скопирована'
  } catch {
    const field = document.createElement('input')
    field.readOnly = true
    field.value = url.href
    field.setAttribute('aria-label','Ссылка на адрес')
    statusMessage.replaceChildren('Скопируйте ссылку',field)
    field.focus()
    field.select()
  }
})

function showDestination(place) {
  if (place.getAttribute('aria-pressed') === 'true') return
  const {point, title} = place.dataset
  for (const item of destinations) item.setAttribute('aria-pressed', String(item === place))
  statusMessage.textContent = ''
  directionsMap.title = title
  lockMap()
  mapImage.src = place.id === 'storage' ? new URL('map-storage-metro.svg?v=2', officeImage).href : officeImage
  routeLink.href = 'https://yandex.ru/maps/?' + new URLSearchParams({rtext:'~'+point, rtt:'auto'})
  routeLink.setAttribute('aria-label', 'Построить маршрут — ' + title)
}
for (const place of destinations) {
  place.addEventListener('click', () => {
    if (location.hash !== '#'+place.id) history.pushState(history.state,'','#'+place.id)
    showDestination(place)
  })
}

function selectDestination() {
  const button = [...destinations].find(place => '#'+place.id === location.hash)
  showDestination(button || destinations[0])
}
selectDestination()
window.addEventListener('hashchange', selectDestination)
window.addEventListener('popstate', selectDestination)
window.addEventListener('pageshow', selectDestination)
document.querySelectorAll('.locations a').forEach(link => {
  link.addEventListener('click', () => {
    if (location.hash === link.hash) selectDestination()
  })
})
