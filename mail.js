;(() => {
  const recipient = 'baltic@termal.ru'
  const maxProfile = ''
  const box = document.createElement('dialog')
  box.className = 'write-mail'
  box.setAttribute('aria-labelledby', 'write-title')
  const phone = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4q0 2-2 2C11 21 3 13 3 5q0-2 2-2Z"/></svg>'
  box.innerHTML = `
    <h2 id="write-title" tabindex="-1" autofocus>Связаться с инженером</h2>
    <button type="button" aria-label="Закрыть" class="dismiss"><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 4l12 12M16 4 4 16"/></svg></button>
    <a class="by-email" href="mailto:${recipient}">
      <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7"/></svg>
      <span>Электронная почта<strong>${recipient}</strong></span>
    </a>
    <a href="tel:+78125660297">${phone}<span>Санкт-Петербург<strong>+7 812 566-02-97</strong></span></a>
    <a href="tel:+74951081168">${phone}<span>Москва<strong>+7 495 108-11-68</strong></span></a>`
  document.body.append(box)
  const email = box.querySelector('.by-email')
  {
    const link = document.createElement('a')
    link.className = 'max-contact'
    if (maxProfile) {
      link.href = maxProfile
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
    } else {
      link.setAttribute('role', 'link')
      link.setAttribute('aria-disabled', 'true')
    }
    link.textContent = 'Написать в MAX'
    if (!maxProfile) link.insertAdjacentHTML('beforeend', '<small class="max-soon">Скоро</small>')
    const footerMail = document.querySelector('footer .row a[href^="mailto:"]')
    const group = document.createElement('div')
    group.className = 'contact-channels'
    footerMail.replaceWith(group)
    group.append(footerMail, link.cloneNode(true))
    box.append(link.cloneNode(true))
    const header = document.querySelector('header .contact')
    const call = document.createElement('button')
    call.type = 'button'
    call.className = 'call-office'
    call.setAttribute('aria-haspopup', 'dialog')
    call.setAttribute('aria-label', 'Позвонить в Санкт-Петербург или Москву')
    call.innerHTML = phone + header.querySelector('a[href^="tel:"]').textContent
    call.onclick = () => showContact(true)
    header.replaceChildren(call, link)
  }
  box.querySelector('.dismiss').onclick = () => box.close()
  box.onclick = e => { if (e.target === box) box.close() }
  function showContact(phonesOnly) {
    box.querySelector('h2').textContent = phonesOnly ? 'Позвонить в офис' : 'Связаться с инженером'
    email.hidden = phonesOnly
    box.querySelector('.max-contact').hidden = phonesOnly
    box.showModal()
    box.scrollTop = 0
  }
  window.openLetter = (subject = 'Запрос на подбор оборудования') => {
    email.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject)
    showContact(false)
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a.btn[href^="mailto:baltic@termal.ru"]')
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const title = document.querySelector('main h1')?.textContent.trim()
    openLetter(new URL(link.href).searchParams.get('subject') || (title ? 'Вопрос по теме «'+title+'»' : undefined))
  })
})()
