// Включается только для отмеченных переходов с прежнего сайта.
// Хеш обрабатываем до подключения сценария страницы поставок.
(() => {
  const news = location.hash === '#news:from-termal'
  if (location.hash !== '#from-termal' && !news) return
  const host = news && document.getElementById('news')
  const note = document.getElementById('termal-entry')
  if (!note) return
  const clean = new URL(location.href)
  clean.hash = host ? 'news' : ''
  try { history.replaceState(history.state, '', clean.href) } catch {}
  if (host) host.prepend(note)
  note.hidden = false
  note.querySelector('button').addEventListener('click', () => {
    note.hidden = true
    const next = (host || document.querySelector('main'))?.querySelector('h2, h1')
    if (next) {
      if (!next.hasAttribute('tabindex')) next.setAttribute('tabindex', '-1')
      next.focus({preventScroll: true})
    }
  })
  if (host) {
    host.scrollIntoView({block:'start', behavior:'instant'})
  }
})()
