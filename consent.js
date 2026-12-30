(() => {
  const key = 'electrum-analytics-v1'
  const lifetime = 180 * 86400000
  const policy = new URL('assets/pd.pdf', document.currentScript.src)
  const counterId = 115291581
  const production = ['electrum-spb.ru', 'www.electrum-spb.ru'].includes(location.hostname)
  let permitted = false
  let loading = false
  let ready = false
  let active = false
  const pendingGoals = []

  // Only consented, user-initiated actions, with no email text or contact data.
  function reach(goal) {
    if (!permitted) return
    if (active) window.ym(counterId, 'reachGoal', goal)
    else if (loading) pendingGoals.push(goal)
  }
  const actions = new Set(['quote_open', 'copy_letter', 'copy_address'])
  window.addEventListener('electrum:contact', event => {
    if (actions.has(event.detail)) reach(event.detail)
  })
  window.addEventListener('submit', event => {
    if (event.isTrusted && event.target.id === 'pick' && document.querySelector('#body .compare')) {
      reach('selection_complete')
    }
  })

  // mail.js cancels some mailto links to show the contact chooser first.
  // Listen after its document handler and send only fixed event names.
  window.addEventListener('click', event => {
    if (!permitted || !event.isTrusted || event.defaultPrevented || event.button !== 0) return
    const link = event.target.closest?.('a[href]')
    if (!link || link.getAttribute('aria-disabled') === 'true') return
    let goal
    if (link.protocol === 'tel:') goal = 'contact_phone'
    else if (link.protocol === 'mailto:') goal = 'contact_email'
    else if (link.matches('.max-contact') && link.protocol === 'https:' &&
             /(^|\.)max\.ru$/i.test(link.hostname)) goal = 'contact_max'
    else if (link.origin === location.origin && link.pathname.startsWith('/katalog/')) {
      if (/\.pdf$/i.test(link.pathname)) goal = 'product_pdf'
      else if (link.closest('#body') && new URL(link.href).searchParams.has('flow')) goal = 'selection_model'
    }
    if (goal) reach(goal)
  })

  function updateCounter(allowed) {
    if (!production) return
    permitted = allowed
    if (!allowed) {
      pendingGoals.length = 0
      if (active) {
        window.ym(counterId, 'destruct')
        active = false
        for (const name of ['_ym_uid', '_ym_d', '_ym_isad', '_ym_visorc']) {
          const expired = name + '=; Path=/; Max-Age=0'
          document.cookie = expired
          document.cookie = expired + '; Domain=electrum-spb.ru'
        }
      }
      return
    }
    if (active || loading) return
    if (ready) {
      document.body.classList.add('ym-disable-keys')
      window.ym(counterId, 'init', {
        webvisor: false, clickmap: false, trackLinks: false, ecommerce: false,
        accurateTrackBounce: true
      })
      active = true
      for (const goal of pendingGoals.splice(0)) window.ym(counterId, 'reachGoal', goal)
      return
    }
    loading = true
    window.ym = window.ym || function () {
      (window.ym.a = window.ym.a || []).push(arguments)
    }
    window.ym.l = Date.now()
    const tag = document.createElement('script')
    tag.src = 'https://mc.yandex.ru/metrika/tag.js'
    tag.async = true
    tag.onload = () => {
      ready = true
      loading = false
      // Consent can be withdrawn before the script finishes loading.
      if (permitted) updateCounter(true)
    }
    tag.onerror = () => {
      loading = false
      pendingGoals.length = 0
      tag.remove()
    }
    document.head.append(tag)
  }

  let settings = document.querySelector('#privacy .cookie-settings')
  const copyright = document.querySelector('.site-footer .signature small')
  if (!settings && copyright) {
    settings = document.createElement('button')
    settings.type = 'button'
    settings.className = 'cookie-settings'
    settings.setAttribute('aria-controls', 'cookie-banner')
    settings.textContent = 'Настройки cookies'
    settings.style.cssText = 'display:block;color:inherit;background:none;padding:6px 0'
    copyright.append(settings)
  }

  const banner = document.createElement('div')
  banner.id = 'cookie-banner'
  banner.hidden = true
  banner.setAttribute('role', 'dialog')
  banner.setAttribute('aria-labelledby', 'cookie-title')
  banner.setAttribute('aria-describedby', 'cookie-copy')
  banner.innerHTML = `
    <div><strong id="cookie-title">Аналитика сайта</strong>
    <p id="cookie-copy">Разрешить cookies Яндекс Метрики для анализа посещений?
    <a target="_blank" rel="noopener">Политика обработки данных</a></p></div>
    <div class="cookie-actions">
      <button type="button" id="cookie-reject">Без аналитики</button>
      <button type="button" id="cookie-accept">Разрешить</button>
    </div>`
  banner.querySelector('a').href = policy.href
  const header = document.querySelector('header')
  if (header) header.after(banner)
  else document.body.prepend(banner)
  const reject = banner.querySelector('#cookie-reject')
  const accept = banner.querySelector('#cookie-accept')
  let editing = false

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(key))
      if (value && typeof value.allowed === 'boolean' && value.until > Date.now()) return value.allowed
    } catch {}
    return null
  }

  function apply(allowed) {
    banner.classList.remove('editing')
    banner.hidden = allowed !== null
    settings?.setAttribute('aria-expanded', String(!banner.hidden))
    updateCounter(allowed === true)
    window.dispatchEvent(new CustomEvent('electrum:analytics', {detail: {allowed: allowed === true}}))
  }

  function choose(allowed) {
    try {
      localStorage.setItem(key, JSON.stringify({allowed, until: Date.now() + lifetime}))
    } catch {} // Keep the choice for this page when storage is disabled.
    apply(allowed)
    if (editing) settings?.focus({preventScroll:true})
    editing = false
  }

  if (settings) settings.hidden = false
  settings?.addEventListener('click', () => {
    editing = true
    banner.classList.add('editing')
    banner.hidden = false
    settings?.setAttribute('aria-expanded', 'true')
    reject.focus({preventScroll:true})
  })
  accept.onclick = () => choose(true)
  reject.onclick = () => choose(false)
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) apply(read())
  })
  window.addEventListener('pageshow', e => { if (e.persisted) apply(read()) })
  apply(read())
})()
