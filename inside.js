const menu = document.getElementById('menu')
const nav = document.getElementById('nav')
function closeMenu(){nav.classList.remove('open'); menu.setAttribute('aria-expanded','false')}
menu.onclick = () => menu.setAttribute('aria-expanded',nav.classList.toggle('open'))
nav.onclick = closeMenu
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()})
const tabs = document.querySelectorAll('.tabs a')
function selectTab(event) {
  const target = document.getElementById(location.hash.slice(1))
  const wasHidden = target?.matches('#models, .full-spec [id]') && target.closest('[hidden], details:not([open])')
  const fullTable = target?.closest('details.full-spec')
  if (fullTable) fullTable.open = true
  const active = [...tabs].find(tab => document.querySelector(tab.hash)?.contains(target)) || tabs[0]
  for (const tab of tabs) {
    document.querySelector(tab.hash).hidden = tab !== active
    if (tab === active) tab.setAttribute('aria-current', 'true')
    else tab.removeAttribute('aria-current')
  }
  // Native fragment scrolling runs before a hidden panel can be revealed.
  if (wasHidden || (event?.type === 'hashchange' && target?.matches('#info1') && document.querySelector('.overview'))) {
    target.scrollIntoView({block:'start'})
  }
}
selectTab()
window.addEventListener('hashchange', selectTab)
const pricePanel = document.querySelector('.model-list')?.parentElement
if (pricePanel) {
  // Keep the floating shortcut clear of links in the narrow price and comparison rows.
  const observer = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('viewing-prices', entry.isIntersecting)
  })
  observer.observe(pricePanel)
}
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

const photos = [...document.querySelectorAll('main .article a:has(img),main .article .wrap>img,main .product>img')]
if(photos.length){
 const view=document.createElement('dialog')
 view.className='viewer'
 view.innerHTML='<button class="close" aria-label="Закрыть">×</button><img alt=""><div class="row"><button aria-label="Предыдущее фото">Назад</button><span></span><button aria-label="Следующее фото">Далее</button></div>'
 document.body.append(view)
 let current=0
 function displayPhoto(index){
   current=(index+photos.length)%photos.length
   const item=photos[current]
   view.querySelector('img').src=item.href||item.src
   view.querySelector('span').textContent=(current+1)+' / '+photos.length
   if(!view.open)view.showModal()
 }
 photos.forEach((item,index)=>{
   if(!item.href){
     item.tabIndex=0;item.setAttribute('role','button');item.setAttribute('aria-label','Увеличить фотографию')
     item.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();displayPhoto(index)}}
   }
   item.onclick=e=>{e.preventDefault();displayPhoto(index)}
 })
 view.querySelector('.close').onclick=()=>view.close()
 view.querySelector('.row').hidden=photos.length===1
 view.querySelector('.row button').onclick=()=>displayPhoto(current-1)
 view.querySelector('.row button:last-child').onclick=()=>displayPhoto(current+1)
 view.onkeydown=e=>{if(e.key==='ArrowRight')displayPhoto(current+1);if(e.key==='ArrowLeft')displayPhoto(current-1)}
 view.onclick=e=>{if(e.target===view)view.close()}
}

document.querySelectorAll('.scroll-help + .scroll').forEach(region => {
  const update = () => {
    const overflow = region.scrollWidth > region.clientWidth
    region.previousElementSibling.hidden = !overflow
    region.tabIndex = overflow ? 0 : -1
  }
  const observer = new ResizeObserver(update)
  observer.observe(region)
  observer.observe(region.querySelector('table'))
  update()
})
