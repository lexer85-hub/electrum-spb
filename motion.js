;(() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const header = document.querySelector('header')
 const progress = document.createElement('span')
 progress.className = 'reading'
 progress.setAttribute('aria-hidden','true')
 header.append(progress)
 const top = document.createElement('button')
 top.className = 'to-top'
 top.hidden = true
 top.setAttribute('aria-label','В начало страницы')
 top.textContent = 'Наверх'
 top.onclick = () => {
   header.querySelector('a').focus({preventScroll:true})
   window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
 }
 document.body.append(top)
 let scheduled = false
 function update(){
   scheduled = false
   const max = document.documentElement.scrollHeight-innerHeight
   const fraction = Math.max(0,Math.min(1,scrollY/Math.max(1,max)))
   if(scrollY>26 || scrollY<4) header.classList.toggle('compact',scrollY>26)
   progress.style.transform = 'scaleX('+fraction+')'
   top.hidden = scrollY<Math.min(innerHeight*.7,440)
 }
 function queue(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
 addEventListener('scroll',queue,{passive:true})
 addEventListener('resize',queue)
 new ResizeObserver(queue).observe(document.body)
 update()

 const enter = new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     if(!isIntersecting)continue
     enter.unobserve(target)
     if(!reduced.matches && target.getBoundingClientRect().top>0)target.classList.add('entered')
   }
 },{rootMargin:'0px 0px -3% 0px'})
 document.querySelectorAll('main>section:not(.hero),main>.pick,.inside .article .wrap>img,.inside .address,.inside .grid,.clientsTitle,.gallery').forEach(el=>enter.observe(el))

 const figures=document.querySelectorAll('.features .num')
 if(!figures.length)return
 const counter = new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     if(!isIntersecting)continue
     counter.unobserve(target)
     if(reduced.matches)continue
     const original=target.textContent
     const end=Number(target.dataset.count)
     target.setAttribute('aria-hidden','true')
     const label=document.createElement('span')
     label.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)'
     label.textContent=original
     target.before(label)
     const start=performance.now()
     function draw(now){
       const t=Math.min(1,Math.max(0,(now-start)/1200))
       if(t>=1||reduced.matches){target.textContent=original;return}
       const value=Math.floor(end*(1-(1-t)**3))
       const n=String(value).replace(/(\d)(\d{3})$/, '$1\u00a0$2')
       target.textContent = end===20 ? n+' '+(value===1?'год':value>1&&value<5?'года':'лет')+' опыта' :
         end===3000 ? (value<30?'': '30–')+n+' кВт' : 'До '+n+' кг/ч'
       requestAnimationFrame(draw)
     }
     requestAnimationFrame(draw)
   }
 },{threshold:.35})
 figures.forEach((el,i)=>{el.dataset.count=[3000,5400,20][i];counter.observe(el)})

 const clients=document.querySelector('.clients')
 const heading=document.querySelector('.clientsTitle')
 const container=document.createElement('div')
 container.className='belt'
 clients.before(container)
 container.append(clients)
 const titleRow=document.createElement('div')
 titleRow.className='client-heading'
 heading.before(titleRow)
 const pause=document.createElement('button')
 pause.className='round-action'
 titleRow.append(heading,pause)
 function setPause(stopped){
   container.classList.toggle('stopped',stopped)
   pause.textContent=stopped?'▶':'Ⅱ'
   pause.setAttribute('aria-label',stopped?'Запустить ленту заказчиков':'Остановить ленту заказчиков')
 }
 setPause(false)
 pause.onclick=()=>setPause(!container.classList.contains('stopped'))
 for(const child of [...clients.children]){
   const copy=child.cloneNode(true)
   copy.setAttribute('aria-hidden','true')
   clients.append(copy)
 }
 new IntersectionObserver(([entry])=>{
   container.classList.toggle('running',entry.isIntersecting)
 }).observe(container)

 const cards=[...document.querySelectorAll('.cases>a')]
 const view=document.createElement('dialog')
 view.className='viewer project-view'
 view.setAttribute('aria-labelledby','project-name')
 view.innerHTML='<button class="close" aria-label="Закрыть">×</button><img alt=""><div class="row"><button aria-label="Предыдущий проект">Назад</button><div class="caption" aria-live="polite"><small></small><h3 id="project-name"></h3><a>Подробнее о проекте</a></div><button aria-label="Следующий проект">Далее</button></div>'
 document.body.append(view)
 const prev=view.querySelector('.row button'), next=view.querySelector('button:last-child')
 const image=view.querySelector('img')
 let current=0
 const slides=cards.map((link,index)=>{
   const article=document.createElement('article')
   article.className='project'
   const button=document.createElement('button')
   const title=link.querySelector('h3')
   const pic=link.querySelector('img')
   const name=title.textContent
   button.className='project-photo'
   button.setAttribute('aria-label','Открыть галерею — '+name)
   button.append(link.firstElementChild)
   link.before(article)
   article.append(button,title,link.querySelector('p'),link)
   link.setAttribute('aria-label','Подробнее — '+name)
   button.onclick=()=>show(index)
   return {name,src:pic.src,href:link.href}
 })
 function show(index){
   const direction=index-current
   current=(index+slides.length)%slides.length
   const slide=slides[current]
   image.src=slide.src
   image.alt=slide.name
   view.querySelector('small').textContent=(current+1)+' / '+slides.length
   view.querySelector('h3').textContent=slide.name
   view.querySelector('a').href=slide.href
   if(!view.open)view.showModal()
   else if(!reduced.matches)image.animate([{opacity:.3,transform:'translateX('+Math.sign(direction)*18+'px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
 }
 prev.onclick=()=>show(current-1)
 next.onclick=()=>show(current+1)
 view.querySelector('.close').onclick=()=>view.close()
 view.onclick=e=>{if(e.target===view)view.close()}
 view.onkeydown=e=>{
   if(e.key==='ArrowLeft')show(current-1)
   if(e.key==='ArrowRight')show(current+1)
 }
 let touch
 image.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null}
 image.ontouchend=e=>{
   if(!touch)return
   const dx=e.changedTouches[0].clientX-touch.clientX
   const dy=e.changedTouches[0].clientY-touch.clientY
   if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy))show(current-Math.sign(dx))
   touch=null
 }
})()

// Photo rendering presets. Keep the original documentation and zoom sources intact.
;(() => {
 // Avoid seams between SVG filter tiles in WebKit.
 if(navigator.vendor === 'Apple Computer, Inc.' || CSS.supports('-webkit-touch-callout','none')){
   document.documentElement.classList.add('photo-ready','native-grades')
   return
 }
 const presets = {
   steel: [.085, '0 .195 .483 .786 .985', '.009 .211 .503 .805 1', '.023 .228 .527 .827 1'],
   daylight: [.12, '0 .218 .502 .794 1', '.006 .224 .51 .797 1', '.014 .232 .525 .81 1'],
   fluorescent: [.13, '0 .265 .593 .867 1', '0 .269 .594 .864 1', '.01 .201 .455 .701 .947'],
   workshop: [.075, '.01 .273 .553 .794 .995', '.015 .28 .555 .798 1', '.03 .296 .566 .812 1'],
   equipment: [.09, '0 .212 .477 .76 1', '0 .217 .482 .764 1', '.005 .223 .491 .774 1']
 }
 const filters = Object.entries(presets).map(([name,[k,r,g,b]]) => `
   <filter id="photo-${name}" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
     <feComponentTransfer>
       <feFuncR type="table" tableValues="${r}"/>
       <feFuncG type="table" tableValues="${g}"/>
       <feFuncB type="table" tableValues="${b}"/>
     </feComponentTransfer>
     <feConvolveMatrix order="3" kernelMatrix="0 -${k} 0 -${k} ${1+4*k} -${k} 0 -${k} 0" divisor="1" preserveAlpha="true"/>
   </filter>`).join('')
 document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" aria-hidden="true" style="position:absolute;pointer-events:none"><defs>${filters}</defs></svg>`)
 document.documentElement.classList.add('photo-ready')
})()
