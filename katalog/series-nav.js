// Ordinary document links keep each model's metadata, analytics, PDF and quote independent.
;(() => {
  const card = document.querySelector('.model')
  const name = card.querySelector('.model-heading :is(h1,h2)').textContent
  const picker = document.querySelector('.series-switcher')
  const tabs = [...document.querySelectorAll('.series-tabs a')]
  const active = tabs.find(a => a.hasAttribute('aria-current'))
  const spec = document.getElementById('spec')
  const params = new URLSearchParams(location.search)
  const choices = [...card.querySelectorAll('input[type=radio]')]
  const price = card.querySelector('.model-price')
  const conditions = price.querySelector('span')
  const original = conditions.textContent
  const hint = card.querySelector('.hint')
  const flow = Number(params.get('flow'))
  let dock, select

  // Map by meaning, not by position. The available superheat settings differ by model.
  function code(input) {
    if (!input) return ''
    if (input.dataset.optionFlow) return 'rise-' + parseInt(input.value, 10)
    if (input.dataset.extra) return 'reinforced'
    if (input.dataset.request && !input.defaultChecked) return 'smooth'
    return ''
  }
  function modelURL(href) {
    const url = new URL(href, location.href)
    const choice = code(choices.find(el => el.checked))
    if (choice) url.searchParams.set('option', choice)
    else url.searchParams.delete('option')
    if (Number.isFinite(flow) && flow >= 1) url.searchParams.set('flow', flow)
    return url
  }
  function sync() {
    // model.js has already recalculated the active choice and both quote actions.
    const option = choices.find(el => el.checked)
    if (price.dataset.vat) {
      const vat = price.dataset.vat.replace(/^База /, '').replace(/\.$/, '')
      conditions.textContent = (option?.dataset.extra ? 'Усиленное' : 'ПК-02') + ' · ' + vat
    }
    for (const link of document.querySelectorAll('.series-switcher a, .series-dock a, .model-heading h2 a, .series-materials a[href]')) {
      if (link.closest('.series-materials') && !tabs.some(tab => tab.pathname === link.pathname)) continue
      link.href = modelURL(link.href).href
    }
    if (dock) dock.querySelector('b').textContent = price.querySelector('strong').textContent
  }
  const requested = params.get('option')
  const match = requested && choices.find(input => code(input) === requested)
  if (match) {
    match.checked = true
    match.dispatchEvent(new Event('change', {bubbles:true}))
  } else if (requested) {
    const url = new URL(location.href)
    url.searchParams.delete('option')
    history.replaceState(history.state, '', url)
  }
  card.addEventListener('change', () => {
    history.replaceState(history.state, '', modelURL(location.href))
    sync()
  })

  const popup = document.createElement('dialog')
  popup.className = 'series-dialog'
  popup.innerHTML = '<button type="button" aria-label="Закрыть">×</button><h2 id="series-title"></h2><div></div>'
  popup.setAttribute('aria-labelledby', 'series-title')
  popup.querySelector('button').onclick = () => popup.close()
  popup.onclick = e => { if (e.target === popup) popup.close() }
  document.body.append(popup)
  function show(title, html) {
    popup.querySelector('h2').textContent = title
    const content = popup.querySelector('div')
    content.innerHTML = html
    popup.showModal()
    return content
  }
  card.querySelector('[data-share-model]').onclick = () => {
    const content = show('Ссылка на «' + name + '»',
      '<input readonly aria-label="Прямая ссылка на модель"><button type="button" class="btn">Скопировать ссылку</button><small role="status"></small>')
    const input = content.querySelector('input')
    input.value = modelURL(card.dataset.page).href
    input.onfocus = () => input.select()
    content.querySelector('button').onclick = async () => {
      const status = content.querySelector('small')
      try {
        await navigator.clipboard.writeText(input.value)
        status.textContent = 'Ссылка скопирована'
      } catch {
        input.focus()
        input.select()
        status.textContent = 'Скопируйте выделенную ссылку'
      }
    }
  }
  const help = card.querySelector('[data-version-help]')
  if (help) help.onclick = () => {
    const content = show('Исполнение «' + name + '»', '<p></p><p></p>')
    content.firstChild.textContent = original
    content.lastChild.textContent = hint.textContent
  }

  if (picker) {
    const strip = picker.querySelector('.series-tabs')
    function center() {
      const center = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2
      const step = tabs[1].offsetLeft - tabs[0].offsetLeft
      strip.scrollLeft = step > 0 ? Math.round(center / step) * step : 0
    }
    new ResizeObserver(center).observe(strip)
    center()
    dock = document.createElement('div')
    dock.hidden = true
    dock.className = 'series-dock'
    dock.innerHTML = '<div class="wrap"><select aria-label="Выбрать модель серии"></select><b></b><button type="button" class="btn">Запросить КП</button></div>'
    select = dock.querySelector('select')
    select.before(picker.firstElementChild.cloneNode(true))
    select.after(picker.lastElementChild.cloneNode(true))
    for (const tab of tabs) {
      select.add(new Option(tab.getAttribute('aria-label'), tab.pathname, tab === active, tab === active))
    }
    select.onchange = () => {
      const target = tabs[select.selectedIndex]
      select.selectedIndex = tabs.indexOf(active)
      target.click()
    }
    dock.querySelector('.btn').onclick = () => card.querySelector('.config .btn').click()
    document.body.append(dock)
    const end = document.querySelector('.series-materials, .page-ending')
    function dockVisibility() {
      const hidden = picker.getBoundingClientRect().bottom > 0 || end.getBoundingClientRect().top < 150
      if (dock.hidden !== hidden) dock.hidden = hidden
    }
    addEventListener('scroll', dockVisibility, {passive:true})
    addEventListener('resize', dockVisibility)
    addEventListener('pageshow', () => {
      select.selectedIndex = tabs.indexOf(active)
      dockVisibility()
    })
    dockVisibility()
  }
  sync()
  addEventListener('pageshow', sync)

  // inside.js opens the selected panel after the browser's native fragment jump.
  const description = document.getElementById('description')
  if (description) addEventListener('hashchange', () => {
    if (location.hash === '#description') description.scrollIntoView({block:'start'})
  })

  // Keep the page URL shareable. Carry scroll only to the next click in this tab.
  const key = 'electrum-series-transition'
  document.addEventListener('click', event => {
    const link = event.target.closest('.series-switcher a, .series-dock a')
    if (!link || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (link.pathname === location.pathname) {
      event.preventDefault()
      return
    }
    const offset = spec.getBoundingClientRect().top
    const position = {to:link.href, time:Date.now(), y:scrollY, spec:offset <= 165 ? offset : null}
    try { sessionStorage.setItem(key, JSON.stringify(position)) } catch {}
  })
  let position
  try {
    position = JSON.parse(sessionStorage.getItem(key))
    sessionStorage.removeItem(key)
  } catch {}
  if (position?.to === location.href && Date.now() - position.time < 30000 &&
      performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    function restore() {
      const y = position.spec === null ? position.y : scrollY + spec.getBoundingClientRect().top - position.spec
      window.scrollTo({top:y, behavior:'instant'})
    }
    restore()
    document.fonts.ready.then(restore)
  }
})()
