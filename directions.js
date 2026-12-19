const destinations = document.querySelectorAll('.destinations button')
const directionsMap = document.querySelector('#warehouse iframe')
const routeLink = document.querySelector('#warehouse .btn')
const preview = document.querySelector('#warehouse .map-preview')
const activate = preview.querySelector('button')
preview.hidden = false
activate.addEventListener('click', () => {
  preview.hidden = true
  directionsMap.hidden = false
  directionsMap.src = directionsMap.dataset.src
  directionsMap.focus()
})

for (const place of destinations) {
  place.addEventListener('click', () => {
    if (place.getAttribute('aria-pressed') === 'true') return
    const {point, zoom, title} = place.dataset
    const [lat, lon] = point.split(',')
    const center = lon + ',' + lat
    for (const item of destinations) item.setAttribute('aria-pressed', String(item === place))
    directionsMap.title = title
    directionsMap.dataset.src = 'https://yandex.ru/map-widget/v1/?' + new URLSearchParams({ll:center, z:zoom, pt:center+',pm2blm'})
    if (directionsMap.hidden) {
      const image = preview.querySelector('img')
      image.src = new URL('map-' + place.id + '-metro.svg?v=2', image.src).href
      activate.setAttribute('aria-label', 'Открыть Яндекс Карты — ' + title + ', метро ' + (place.id === 'office' ? 'Гражданский проспект' : 'Девяткино'))
    } else {
      directionsMap.src = directionsMap.dataset.src
    }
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
