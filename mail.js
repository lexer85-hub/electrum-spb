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
    <div class="copy-tools">
      <button type="button" data-copy="address">Скопировать адрес</button>
      <button type="button" data-copy="letter">Скопировать письмо</button>
      <small role="status"></small>
      <textarea hidden readonly aria-label="Текст для копирования"></textarea>
    </div>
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
    const footerMax = link.cloneNode(true)
    const label = document.createElement('span')
    label.textContent = 'Мессенджер'
    const status = footerMax.querySelector('.max-soon')
    if (status) label.append(status)
    footerMax.prepend(label)
    group.append(footerMail, footerMax)
    box.append(link.cloneNode(true))
    const header = document.querySelector('header .contact')
    const call = header.querySelector('a[href^="tel:"]')
    call.className = 'call-office'
    call.setAttribute('aria-label', 'Позвонить в Санкт-Петербург, ' + call.textContent)
    call.innerHTML = phone + '<span>' + call.textContent + '</span><b>Позвонить</b>'
    link.setAttribute('aria-label', maxProfile ? 'Написать в MAX' : 'Написать в MAX — скоро')
    link.firstChild.replaceWith(Object.assign(document.createElement('span'), {textContent:'MAX'}))
    header.classList.add('quick-contact')
    header.replaceChildren(call, link)
    const bar = document.createElement('div')
    bar.className = 'mobile-contacts'
    bar.setAttribute('role', 'group')
    bar.setAttribute('aria-label', 'Быстрая связь')
    const dial = document.createElement('button')
    const write = document.createElement('button')
    for (const button of [dial, write]) {
      button.type = 'button'
      button.setAttribute('aria-haspopup', 'dialog')
    }
    dial.className = 'call-office'
    dial.innerHTML = phone + 'Позвонить'
    dial.onclick = () => openLetter(undefined, '', 'call')
    write.className = 'btn'
    write.append(email.querySelector('svg').cloneNode(true), 'Написать')
    write.onclick = () => {
      const title = document.querySelector('main h1')?.textContent.trim()
      openLetter(title ? 'Вопрос по теме «'+title+'»' : undefined, '', 'write')
    }
    bar.append(dial, write)
    document.body.append(bar)
  }
  box.querySelector('.dismiss').onclick = () => box.close()
  box.onclick = e => { if (e.target === box) box.close() }
  const notice = box.querySelector('[role=status]')
  const fallback = box.querySelector('textarea')
  const copyLetter = box.querySelector('[data-copy=letter]')
  let draft = ''
  box.querySelectorAll('[data-copy]').forEach(button => {
    button.onclick = async () => {
      const address = button.dataset.copy === 'address'
      const text = address ? recipient : draft
      fallback.hidden = true
      try {
        await navigator.clipboard.writeText(text)
        notice.textContent = address ? 'Адрес скопирован' : 'Письмо скопировано'
      } catch {
        notice.textContent = 'Скопируйте выделенный текст'
        fallback.value = text
        fallback.hidden = false
        fallback.focus()
        fallback.select()
      }
    }
  })
  window.openLetter = (subject = 'Запрос на подбор оборудования', body = '', mode = 'all') => {
    box.dataset.mode = mode
    box.querySelector('#write-title').textContent = {call:'Позвонить', write:'Написать', all:'Связаться с инженером'}[mode]
    notice.textContent = ''
    fallback.hidden = true
    copyLetter.hidden = !body
    draft = body
    email.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + (body ? '&body=' + encodeURIComponent(body) : '')
    box.showModal()
    box.scrollTop = 0
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a.btn[href^="mailto:baltic@termal.ru"]')
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const title = document.querySelector('main h1')?.textContent.trim()
    const params = new URL(link.href).searchParams
    openLetter(params.get('subject') || (title ? 'Вопрос по теме «'+title+'»' : undefined), params.get('body') || '')
  })
})()
