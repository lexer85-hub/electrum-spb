const destinations = document.querySelectorAll('.destinations button')
const directionsMap = document.querySelector('#warehouse iframe')
const routeLink = document.querySelector('#warehouse .btn')
for (const place of destinations) {
  place.addEventListener('click', () => {
    if (place.getAttribute('aria-pressed') === 'true') return
    const {point, zoom, title} = place.dataset
    const [lat, lon] = point.split(',')
    const center = lon + ',' + lat
    for (const item of destinations) item.setAttribute('aria-pressed', String(item === place))
    directionsMap.title = title
    directionsMap.src = 'https://yandex.ru/map-widget/v1/?' + new URLSearchParams({ll:center, z:zoom, pt:center+',pm2blm'})
    routeLink.href = 'https://yandex.ru/maps/?' + new URLSearchParams({rtext:'~'+point, rtt:'auto'})
    routeLink.setAttribute('aria-label', 'Построить маршрут — ' + title)
  })
}
