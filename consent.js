(() => {
  const key = 'electrum-analytics-v1'
  const lifetime = 180 * 86400000
  const links = document.querySelector('footer .links')
  const policy = links.querySelector('a[href$="assets/pd.pdf"]')
  const settings = document.createElement('button')
  settings.type = 'button'
  settings.className = 'cookie-settings'
  settings.textContent = 'Настройки cookies'
  settings.setAttribute('aria-controls', 'cookie-banner')
  links.append(settings)

  const banner = document.createElement('div')
  banner.id = 'cookie-banner'
  banner.hidden = true
  banner.setAttribute('role', 'dialog')
  banner.setAttribute('aria-labelledby', 'cookie-title')
  banner.setAttribute('aria-describedby', 'cookie-copy')
  banner.innerHTML = `
    <div><strong id="cookie-title">Аналитика сайта</strong>
    <p id="cookie-copy">Разрешить Яндекс Метрике использовать cookies, чтобы мы могли улучшать сайт?
    <a target="_blank" rel="noopener">Политика обработки данных</a></p></div>
    <div class="cookie-actions">
      <button type="button" id="cookie-reject">Без аналитики</button>
      <button type="button" id="cookie-accept">Разрешить</button>
    </div>`
  banner.querySelector('a').href = policy.href
  document.body.append(banner)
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
    banner.hidden = allowed !== null
    settings.setAttribute('aria-expanded', String(!banner.hidden))
    // Future Metrika integration must start only on explicit opt-in.
    window.dispatchEvent(new CustomEvent('electrum:analytics', {detail: {allowed: allowed === true}}))
  }

  function choose(allowed) {
    try {
      localStorage.setItem(key, JSON.stringify({allowed, until: Date.now() + lifetime}))
    } catch {} // Keep the choice for this page when storage is disabled.
    apply(allowed)
    if (editing) settings.focus({preventScroll:true})
    editing = false
  }

  settings.onclick = () => {
    editing = true
    banner.hidden = false
    settings.setAttribute('aria-expanded', 'true')
    reject.focus({preventScroll:true})
  }
  accept.onclick = () => choose(true)
  reject.onclick = () => choose(false)
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) apply(read())
  })
  window.addEventListener('pageshow', e => { if (e.persisted) apply(read()) })
  apply(read())
})()
