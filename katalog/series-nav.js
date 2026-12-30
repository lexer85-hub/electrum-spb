// Ordinary document links keep each model's metadata, analytics, PDF and quote independent.
;(() => {
  const card = document.querySelector('.model')
  const name = card.querySelector('.model-heading :is(h1,h2)').textContent
  const picker = document.querySelector('.series-switcher')
  const tabs = [...document.querySelectorAll('.series-tabs a')]
  const active = tabs.find(a => a.hasAttribute('aria-current'))
  const materials = document.querySelector('.series-materials')
  const sectionTabs = materials.querySelector('.tabs')
  const about = document.querySelector('.series-summary a')
  const entryURL = location.href
  let pendingPanel = ''
  const modelPaths = new Set([new URL(card.dataset.page, entryURL).pathname, ...tabs.map(tab => tab.pathname)])
  const modelSelector = '.series-switcher a, .model-heading h2 a, .flow-notice a, .series-materials a[href]:not([href^="#"])'
  const params = new URLSearchParams(location.search)
  const choices = [...card.querySelectorAll('input[type=radio]')]
  const price = card.querySelector('.model-price')
  const conditions = price.querySelector('span')
  const original = conditions.textContent
  const hint = card.querySelector('.hint')
  const flow = Number(params.get('flow'))

  // Map by meaning, not by position. The available superheat settings differ by model.
  function code(input) {
    if (!input) return ''
    if (input.dataset.optionFlow) return 'rise-' + parseInt(input.value, 10)
    if (input.dataset.extra) return 'reinforced'
    if (input.dataset.request && !input.defaultChecked) return 'smooth'
    return ''
  }
  function modelURL(href, hash) {
    const url = new URL(href, location.href)
    if (hash !== undefined) url.hash = hash
    const choice = code(choices.find(el => el.checked))
    if (choice) url.searchParams.set('option', choice)
    else url.searchParams.delete('option')
    if (Number.isFinite(flow) && flow >= 1) url.searchParams.set('flow', flow)
    return url
  }
  // Only an explicitly opened section belongs in model URLs. The default card
  // should still open at the top. Nested table anchors stay on their own page.
  function sectionHash() {
    const target = document.getElementById((location.hash || pendingPanel).slice(1))
    return materials.contains(target) ? sectionTabs.querySelector('[aria-current]').hash : ''
  }
  function isModel(link) {
    return link.origin === location.origin && modelPaths.has(link.pathname)
  }
  function sync() {
    // model.js has already recalculated the active choice and both quote actions.
    const option = choices.find(el => el.checked)
    if (price.dataset.vat) {
      const vat = price.dataset.vat.replace(/^База /, '').replace(/\.$/, '')
      conditions.textContent = (option?.dataset.extra ? 'Усиленное' : 'ПК-02') + ' · ' + vat
    }
    const hash = sectionHash()
    about.href = hash || '#description'
    for (const link of document.querySelectorAll(modelSelector)) {
      if (isModel(link)) link.href = modelURL(link.href, hash).href
    }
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
    input.value = modelURL(card.dataset.page, sectionHash()).href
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
  }

  function showSection(tab) {
    // Let inside.js select the tab and update the address, even when the
    // requested panel was hidden when the user followed the link.
    tab.click()
    tab.focus({preventScroll:true})
    materials.scrollIntoView({block:'start'})
  }

  // Keep the original table in the document for printing and the #spec fallback.
  const specs = document.querySelector('.model-specs')
  const more = card.querySelector('.all-spec')
  if (specs && more && typeof HTMLDialogElement !== 'undefined') {
    const dialog = document.createElement('dialog')
    dialog.className = 'spec-dialog'
    dialog.id = 'model-spec-dialog'
    const title = specs.querySelector('h2')
    title.id ||= 'model-spec-title'
    dialog.setAttribute('aria-labelledby', title.id)
    more.setAttribute('aria-haspopup', 'dialog')
    more.setAttribute('aria-controls', dialog.id)
    dialog.innerHTML = '<button type="button" class="spec-close" aria-label="Закрыть">×</button>'
    specs.before(dialog)
    dialog.append(specs)
    function openSpecs() {
      if (!dialog.open) dialog.showModal()
      dialog.scrollTop = 0
    }
    more.onclick = event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      openSpecs()
    }
    dialog.onclick = event => {
      const link = event.target.closest('a[href]')
      if (link || event.target.closest('.spec-close')) dialog.close()
      if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        const tab = [...sectionTabs.querySelectorAll('a')].find(item => item.href === link.href)
        if (tab) {
          event.preventDefault()
          showSection(tab)
        }
      }
      if (event.target !== dialog) return
      const box = dialog.getBoundingClientRect()
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close()
    }
    dialog.onclose = () => {
      if (location.hash === '#spec') history.replaceState(history.state, '', location.pathname + location.search)
    }
    if (location.hash === '#spec') openSpecs()
    addEventListener('hashchange', () => {
      if (location.hash === '#spec') openSpecs()
      else if (dialog.open) dialog.close()
    })
  }

  // inside.js selects the panel with replaceState (no hashchange). Listen after
  // its click handler and after compare.js rebuilds the two model links.
  sectionTabs.addEventListener('click', sync)
  materials.querySelector('.compare')?.addEventListener('change', sync)
  addEventListener('hashchange', sync)
  addEventListener('pageshow', sync)
  about.onclick = event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    showSection(sectionTabs.querySelector('[aria-current]'))
  }
  sync()

  // Transfer view state only within this tab. The public link needs only the
  // model, chosen option, flow and section, never pixel positions or form state.
  const key = 'electrum-series-transition'
  const details = [...materials.querySelectorAll('details')]
  const selects = [...materials.querySelectorAll('.compare select')]
  function saveView() {
    const top = materials.getBoundingClientRect().top
    const view = {
      y:scrollY, offset:top <= document.querySelector('header').offsetHeight ? top : null,
      expanded:details.map(el => el.open), pair:selects.map(el => el.value)
    }
    history.replaceState({...history.state, seriesView:view}, '')
    return view
  }
  document.addEventListener('click', event => {
    const link = event.target.closest(modelSelector)
    if (!link || !isModel(link) || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const fromList = materials.contains(link)
    if (link.pathname === location.pathname) {
      event.preventDefault()
      if (fromList) {
        const control = active || more
        control?.focus({preventScroll:true})
        ;(picker || card).scrollIntoView({block:'start'})
      }
      return
    }
    const view = saveView()
    try { sessionStorage.setItem(key, JSON.stringify({to:link.href, time:Date.now(), fromList, view})) } catch {}
  })
  let transition
  try {
    transition = JSON.parse(sessionStorage.getItem(key))
    sessionStorage.removeItem(key)
  } catch {}
  const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
  const incoming = !returning && transition?.to === entryURL && Date.now() - transition.time < 30000
  const view = returning ? history.state?.seriesView : incoming && transition.view
  if (view) {
    // WebKit can anchor to the header while its logo is resizing. Keep the
    // initial layout stable without disabling the compact header on scroll.
    const logo = document.querySelector('header .logo')
    logo.style.transition = 'none'
    document.documentElement.style.overflowAnchor = 'none'

    // inside.js has already selected the panel. Keep its fragment out of the
    // URL until native anchor scrolling is over. Direct visits are unaffected.
    pendingPanel = sectionHash()
    if (pendingPanel) history.replaceState(history.state, '', location.pathname + location.search)
    // WebKit can still process the fragment on the first frame after pageshow.
    addEventListener('pageshow', () => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (pendingPanel && !location.hash) history.replaceState(history.state, '', pendingPanel)
        pendingPanel = ''
        logo.style.transition = ''
        document.documentElement.style.overflowAnchor = ''
      }))
    }, {once:true})

    details.forEach((el, i) => { el.open = view.expanded[i] })
    selects.forEach((el, i) => { el.value = view.pair[i] })
    if (selects.length) selects[0].dispatchEvent(new Event('change', {bubbles:true}))
    function restore() {
      if (incoming && transition.fromList) {
        (picker || card).scrollIntoView({block:'start', behavior:'instant'})
        return
      }
      const top = view.offset === null ? view.y : scrollY + materials.getBoundingClientRect().top - view.offset
      window.scrollTo({top, behavior:'instant'})
    }
    restore()
    // Forward can reload this document without a matching click on the previous page.
    if (incoming) saveView()
    // A slow image must not pull the reader back after a tab switch.
    if (returning || transition.fromList) {
      addEventListener('pageshow', () => document.fonts.ready.then(restore), {once:true})
    }
  }
})()
