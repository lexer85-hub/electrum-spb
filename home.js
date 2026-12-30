const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],dlg=$('dialog'),film=$('video')
const data=[
['Морская техника','sea','Морская ледостойкая платформа','750 кг пара в час','Для работы на платформе разработана электрическая установка «Гейзер-750АЗП (М)». Проект 2019–2021 годов.','morskoe-napravlenie'],
['Нефтегазовая отрасль','oil','Буровые установки','Пар для обогрева оборудования','На буровых пар используют для технологических процессов и обогрева оборудования на месте эксплуатации.','neftegazovaja-promyshlennost'],
['Атомная отрасль','atom','Сосновый Бор · 2024','Перегрев пара для НИТИ','«Гейзер-800АЗП» для НИТИ им. Александрова производит 800 кг пара в час. Установка оснащена тиристорным регулятором напряжения.','atomnaja-promyshlennost'],
['Фармацевтика','med','Иркутск · 2019','Пар для «Фармасинтеза»','ТЭНовая установка «Гейзер 300Т-ПТ-02» мощностью 300 кВт производит до 400 кг пара в час. Исполнение для закрытых помещений.','farmacevticheskaja-promyshlennost'],
['Пищевая отрасль','food','Москва · 2019','Две установки для BIMBO','На предприятии группы BIMBO установлены два парогенератора «Гейзер 945 АЗП» на базе 12 котлов ТЭП60 каждый.','pishhevaja-promyshlennost'],
['Производство ЭВВ','plant','Промышленное оборудование','Пар и горячая вода','«Электрум» поставляет предприятиям отрасли парогенерирующее и водонагревательное оборудование.','proizvodstvo-promyshlennyh-evv']]
const photos={sea:'assets/sea-header5-scaled.webp',oil:'assets/oil-headers2-scaled.webp',atom:'assets/oil-header-1-scaled.webp',med:'assets/med-header-scaled.webp',food:'assets/food-headers-scaled.webp',plant:'assets/plant-daylight.webp'}
if(matchMedia('(max-width:970px)').matches){
 for(const key of ['sea','oil','atom','med','food']) photos[key]=photos[key].replace('assets/','assets/mobile/')
}
const sectorIcons=[
 '<path d="M3 13l9-4 9 4-3 5M6 18l-3-5m4-2V6h10v5M12 6V3m0 6v8M2 20q2 2 5 0t5 0 5 0 5 0"/>',
 '<path d="M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM8.5 14a4 4 0 0 0 3 3.5"/>',
 '<circle cx="12" cy="12" r="1" fill="currentColor"/>'+[0,60,120].map(a=>`<ellipse cx="12" cy="12" rx="10.8" ry="4.3" transform="rotate(${a} 12 12)"/>`).join(''),
 '<path d="M9 3h6m-5 0v7L4 19q-1 2 1 2h14q2 0 1-2l-6-9V3M7 15h10"/>',
 '<path d="M12 22V9m0 1Q7 6 12 2q5 4 0 8Zm0 5Q5 15 5 8q7 1 7 7Zm0 0q7 0 7-7-7 1-7 7Zm0 6q-7 0-7-6 7 1 7 6Zm0 0q7 0 7-6-7 1-7 6Z"/>',
 '<path d="M3 21V4h4l1 9 6-4v4l7-4v12ZM7 17h1m4 0h1m4 0h1"/>'
]
const equipmentIcons=[
 'M14 2 4 14h7l-1 8 10-13h-7z',
 'M4 3v15a2 2 0 0 0 4 0V6a2 2 0 0 1 4 0v12a2 2 0 0 0 4 0V6a2 2 0 0 1 4 0v15',
 'M3 5h4m4 0h10M3 12h10m4 0h4M3 19h4m4 0h10M7 3h4v4H7zM13 10h4v4h-4zM7 17h4v4H7z',
 'M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM9 15h6m-3-3v6',
 'M3 20h18M6 16c5-5-5-7 0-12m6 12c5-5-5-7 0-12m6 12c5-5-5-7 0-12',
 'M3 4h18l-7 9v6l-4 2v-8zM7 8h10',
 'M3 5h18v14H3zM6 19v2m12-2v2M7 9v6m5-6v6m5-6v6',
 'M2 20V7l10-4 10 4v13zM9 20v-9h6v9M5 11v3m14-3v3',
 'M4 3h16v18H4zM8 7h8m-8 4h2m4 0h2m-8 4h2m4 0h2'
].map(path=>`<path d="${path}"/>`)
function setupPanel(root,names,icons,render){
 const menu=root.querySelector('.sectors'), select=root.querySelector('select')
 menu.innerHTML=names.map((name,i)=>`<button><svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[i]}</svg>${name}</button>`).join('')
 const buttons=[...menu.children]
 function choose(i){
   select.selectedIndex=i
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
   render(i)
 }
 // Keep both controls and the preview on the same item, even after a full Back reload.
 function remember(i){
   history.replaceState({...history.state,[root.id]:i},'')
   choose(i)
 }
 function restore(){
   const i=history.state?.[root.id]
   choose(Number.isInteger(i)&&buttons[i]?i:0)
 }
 select.autocomplete='off'
 buttons.forEach((button,i)=>{
   select.add(new Option(names[i],i))
   button.onclick=()=>remember(i)
 })
 select.onchange=()=>remember(select.selectedIndex)
 select.parentElement.hidden=false
 restore()
 window.addEventListener('pageshow',restore)
 window.addEventListener('popstate',restore)
}
const equipment=all('#catalog article')
setupPanel($('#catalog'),equipment.map(el=>el.dataset.name),equipmentIcons,i=>{
 equipment.forEach((el,j)=>el.hidden=j!==i)
})
function sector(i){
 const panel=$('#projects .case')
 const prior=panel.querySelector('img:not(.previous)')
 if(prior && prior.getAttribute('src')===photos[data[i][1]])return
 const d=data[i]
 panel.innerHTML=`<div class="case-photo"><img loading="lazy" alt="" src="${photos[d[1]]}"></div><div class="case-copy"><div class="label">${d[2]}</div><h3>${d[3]}</h3><p>${d[4]}</p><a href="./${d[5]}/">Подробнее об отрасли</a></div>`
 if(prior && !matchMedia('(prefers-reduced-motion: reduce)').matches){
   const fresh=panel.querySelector('img')
   fresh.loading='eager'
   prior.className='previous'
   fresh.after(prior)
   panel.querySelector('.case-copy').classList.add('switching')
   const finish=()=>{
     if(!panel.contains(prior))return
     prior.style.opacity='0'
     setTimeout(()=>prior.remove(),550)
   }
   fresh.decode().then(finish,finish)
 }
}
setupPanel($('#projects'),data.map(d=>d[0]),sectorIcons,sector)
dlg.setAttribute('aria-labelledby','matches-title')
function popup(s){$('#body').innerHTML=s;if(!dlg.open)dlg.showModal();syncPlayback();dlg.scrollTop=0}
function ask(subject,body){
 if(dlg.open)dlg.close()
 openLetter(subject,body)
}
// Power (kW), maximum output (kg/h), heater type and standard starting price (RUB).
const models = [
  [100,150,1,300000], [160,240,1,350000], [200,300,1,400000], [400,600,1,800000],
  [30,45,2,300000], [60,90,2,400000], [90,135,2,600000], [120,180,2,700000],
  [180,270,2,900000], [200,300,2,900000]
]
const picker = $('#pick')
const demand = $('#pick input')
const heater = $('#pick select')
function showMatches(n, kind, saved) {
  const query = '?flow=' + encodeURIComponent(n)
  const list = models.filter(([,v,t]) => v >= n && (!kind || kind === t))
    .sort((a,b) => a[1] - b[1])
    .map(([k,v,t,price]) => ({
      name:'Гейзер-' + k + (t === 2 ? 'Т' : ''),
      url:'./katalog/' + (t === 1 ? 'parogenerator-ehlektrodnyj' : 'tjenovye-parogeneratory') + '/gejzer-' + k + (t === 2 ? 't' : '') + '/' + query,
      heat:t === 1 ? 'Электродный' : 'ТЭНовый', output:'до ' + v + ' кг/ч', power:'до ' + k + ' кВт',
      price:'от ' + price.toLocaleString('ru-RU') + ' ₽'
    }))
  let s = '<h2 id="matches-title">От ' + n + ' кг/ч пара</h2><p>' + (list.length
    ? 'Предварительный подбор по максимальной подаче пара. Цены указаны для стандартного исполнения.'
    : 'В подборщике нет совпадений. Запросите индивидуальный подбор.') + '</p><div class="compare"></div>'
  for (const item of list) {
    s += '<div class="result"><h3>' + item.name + '</h3><b>' + item.price + '</b><p>' +
      item.output + ' · ' + item.power + ' · ' + item.heat + '</p><a class="more" href="' + item.url + '" aria-label="Открыть модель «' + item.name + '»">Открыть модель</a></div>'
  }
  if (kind !== 1) s += '<p>Для ТЭНовой модели «Гейзер-240» (240 кВт) расход пара уточните у инженера. <a class="more" href="./katalog/tjenovye-parogeneratory/gejzer-240/' + query + '">Запросить параметры</a></p>'
  popup(s + '<button class="btn" id="request">Запросить подбор</button>')
  const comparison = compareSteam($('#body .compare'), list, saved?.comparison)
  const heating = heater.value
  $('#request').onclick = () => ask('Подбор парогенератора от ' + n + ' кг/ч' + (kind ? ' · ' + heating : ''),
    ['Здравствуйте!', '', 'Прошу подобрать парогенератор и сообщить стоимость и срок поставки.',
     'Расход пара: ' + n + ' кг/ч', 'Тип нагрева: ' + heating, 'Рабочее давление: ', 'Город доставки: '].join('\r\n'))
  // Store the results on this history entry only, without creating an extra Back step.
  $('#body').onclick = e => {
    if (!e.target.closest('a') || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    const results = {n, kind, top:dlg.scrollTop, comparison:comparison?.()}
    history.replaceState({...history.state, results}, '')
  }
  if (saved) dlg.scrollTop = saved.top
}
picker.onsubmit = e => {
  e.preventDefault()
  showMatches(Number(demand.value), heater.selectedIndex)
}
window.addEventListener('pageshow', () => {
  const saved = history.state?.results
  if (!saved) return
  demand.value = saved.n
  heater.selectedIndex = saved.kind
  showMatches(saved.n, saved.kind, saved)
})
dlg.addEventListener('close', () => {
  if (history.state?.results) history.replaceState({...history.state, results:null}, '')
})

const factory=$('#factory'), pause=$('#pause'), expand=$('#expand')
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
motionPreference.addEventListener('change',syncPlayback)
let inView=false,manualPause=false,started=false
function reflectPlayback(){
 pause.textContent=film.paused?'▶':'Ⅱ'
 pause.setAttribute('aria-label',film.paused?'Воспроизвести видео':'Приостановить видео')
}
let filmNearby=false,retries=0,stallTimer,lastTime=0
function canPlay(){
 return factory.classList.contains('cinema')&&!document.hidden&&inView&&!manualPause&&!dlg.open
  &&(started||(!motionPreference.matches&&!navigator.connection?.saveData))
}
function prepareFilm(){
 if(!factory.classList.contains('cinema')||!filmNearby||document.hidden)return
 if(!film.poster)film.poster='assets/workshop-poster.jpg'
 if(!motionPreference.matches&&!navigator.connection?.saveData){
  film.preload='auto'
  if(!film.src)film.src=film.dataset.src
 }
}
function watchProgress(){
 clearTimeout(stallTimer)
 if(canPlay()&&!film.paused)stallTimer=setTimeout(retryFilm,8000)
}
function retryFilm(){
 clearTimeout(stallTimer)
 if(!canPlay()||!film.src)return
 if(retries>=2){
  failed=true
  setFactoryMode()
  return
 }
 retries++
 const resumeAt=film.currentTime||lastTime
 film.src=film.dataset.src+'&retry='+retries
 film.currentTime=resumeAt
 syncPlayback()
}
film.addEventListener('timeupdate',()=>{
 if(film.currentTime===lastTime||film.readyState<2)return
 lastTime=film.currentTime
 watchProgress()
})
function syncPlayback(){
 prepareFilm()
 if(!canPlay()){clearTimeout(stallTimer);film.pause();return}
 if(film.error){retryFilm();return}
 if(!film.src)film.src=film.dataset.src
 film.play().catch(reflectPlayback)
 watchProgress()
}
new IntersectionObserver(([entry])=>{
 filmNearby=entry.isIntersecting
 prepareFilm()
},{rootMargin:'800px 0px 1800px'}).observe(factory)
pause.onclick=()=>{
 manualPause=!film.paused
 started=true
 inView=true
 syncPlayback()
}
film.onplay=film.onpause=reflectPlayback
new IntersectionObserver(([entry])=>{
 inView=entry.intersectionRatio>=.25
 syncPlayback()
},{threshold:[0,.25]}).observe(factory)
document.addEventListener('visibilitychange',syncPlayback)
expand.onclick=async()=>{
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(factory.requestFullscreen)await factory.requestFullscreen()
 else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen()
}
if(!document.fullscreenEnabled&&!film.webkitEnterFullscreen)expand.hidden=true
document.addEventListener('fullscreenchange',()=>expand.setAttribute('aria-label',document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран'))

dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
dlg.addEventListener('close',syncPlayback)

const photosOnly=matchMedia('(max-width:760px), (max-width:960px) and (pointer:coarse)')
const chapters=all('#factory .chapters button'), slides=all('#factory article')
const chapterSeconds=5
let activeStep=-1,failed=false
function showStep(index){
 if(index===activeStep)return
 activeStep=index
 slides.forEach((slide,i)=>{
  slide.hidden=i!==index
  chapters[i].setAttribute('aria-pressed',String(i===index))
 })
}
function updateChapter(){
 if(!factory.classList.contains('cinema'))return
 const position=film.currentTime/chapterSeconds
 showStep(Math.min(Math.floor(position),slides.length-1))
 chapters[activeStep].style.setProperty('--played',(position-activeStep)*100+'%')
}
// Keep the bar in sync with playback between the browser's sparse timeupdate events.
let progressFrame
function stopProgress(){
 cancelAnimationFrame(progressFrame)
 updateChapter()
}
function drawProgress(){
 updateChapter()
 if(!film.paused&&!film.ended&&factory.classList.contains('cinema')){
  progressFrame=requestAnimationFrame(drawProgress)
 }
}
film.addEventListener('playing',()=>{
 cancelAnimationFrame(progressFrame)
 drawProgress()
})
for(const event of ['pause','waiting','ended','emptied','error']){
 film.addEventListener(event,stopProgress)
}
film.addEventListener('seeked',updateChapter)
function chooseStep(index){
 showStep(index)
 if(!factory.classList.contains('cinema'))return
 film.preload='auto'
 if(!film.src)film.src=film.dataset.src
 film.currentTime=index*chapterSeconds
 updateChapter()
}
chapters.forEach((button,i)=>button.onclick=()=>chooseStep(i))
function setFactoryMode(){
 const cinema=!photosOnly.matches&&!failed
 factory.classList.add('interactive')
 factory.classList.toggle('cinema',cinema)
 showStep(Math.max(0,activeStep))
 if(!cinema&&film.src){
  film.pause()
  clearTimeout(stallTimer)
  film.removeAttribute('src')
  film.load()
 }else if(cinema&&activeStep>0)chooseStep(activeStep)
 syncPlayback()
}
film.onerror=()=>{if(film.error)retryFilm()}
photosOnly.addEventListener('change',setFactoryMode)
setFactoryMode()
let touchStart
const strip=$('#factory .steps')
strip.ontouchstart=e=>{touchStart=e.touches.length===1?e.touches[0]:null}
strip.ontouchend=e=>{
 if(!touchStart||factory.classList.contains('cinema'))return
 const end=e.changedTouches[0], dx=end.clientX-touchStart.clientX
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(end.clientY-touchStart.clientY))
  chooseStep((activeStep-Math.sign(dx)+slides.length)%slides.length)
}
