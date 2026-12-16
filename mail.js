;(() => {
  const recipient = 'baltic@termal.ru'
  const box = document.createElement('dialog')
  box.className = 'write-mail'
  box.setAttribute('aria-labelledby', 'write-title')
  box.innerHTML = `
    <button type="button" aria-label="Закрыть" class="dismiss">×</button>
    <h2 id="write-title">Написать инженеру</h2>
    <p class="topic"></p>
    <div class="recipient"><input aria-label="Адрес получателя" readonly value="${recipient}"><button type="button">Скопировать</button></div>
    <div role="status"></div>
    <p>Выберите, где открыть письмо. Если нужно, приложите ТЗ и отправьте письмо из своей почты.</p>
    <div class="providers">
      <a target="_blank" rel="noopener noreferrer">Яндекс Почта ↗</a>
      <a target="_blank" rel="noopener noreferrer">Почта Mail ↗</a>
      <a target="_blank" rel="noopener noreferrer">Gmail ↗</a>
      <a>Приложение на устройстве</a>
    </div>
    <p>Если черновик не открылся, скопируйте адрес или позвоните <a href="tel:+78125660297">+7 812 566-02-97</a>.</p>`
  document.body.append(box)
  const status = box.querySelector('[role=status]')
  box.querySelector('.dismiss').onclick = () => box.close()
  box.onclick = e => { if (e.target === box) box.close() }
  box.querySelector('.recipient button').onclick = async () => {
    try {
      await navigator.clipboard.writeText(recipient)
      status.textContent = 'Адрес скопирован'
    } catch {
      const field = box.querySelector('input')
      field.focus()
      field.select()
      status.textContent = 'Адрес выделен. Выберите «Копировать».'
    }
  }
  window.openLetter = (subject = 'Запрос на подбор оборудования') => {
    status.textContent = ''
    box.querySelector('.topic').textContent = subject
    const to = encodeURIComponent(recipient)
    const topic = encodeURIComponent(subject)
    const text = encodeURIComponent('Добрый день!\r\n\r\n' + subject + '\r\n\r\n')
    const links = [
      'https://mail.yandex.ru/compose?to='+to+'&subject='+topic+'&body='+text,
      'https://e.mail.ru/compose/?to='+to+'&subject='+topic+'&body='+text,
      'https://mail.google.com/mail/?view=cm&fs=1&to='+to+'&su='+topic+'&body='+text,
      'mailto:'+recipient+'?subject='+topic+'&body='+text
    ]
    box.querySelectorAll('.providers a').forEach((a,i)=>a.href=links[i])
    box.showModal()
    box.scrollTop = 0
  }
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href^="mailto:baltic@termal.ru"]')
    if (!link || box.contains(link) || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const title = document.querySelector('main h1')?.textContent.trim()
    const subject = new URL(link.href).searchParams.get('subject')
    openLetter(subject || (title && link.closest('main.article, .article') ? 'Вопрос по теме «'+title+'»' : undefined))
  })
})()
