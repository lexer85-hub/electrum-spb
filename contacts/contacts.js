const detailsBlock = document.querySelector('.company-data')
const copyDetails = detailsBlock.querySelector('button')
if (navigator.clipboard) {
  copyDetails.hidden = false
  copyDetails.addEventListener('click', async () => {
    const status = detailsBlock.querySelector('[role=status]')
    const lines = [...detailsBlock.querySelectorAll('dl div')].map(row =>
      row.querySelector('dt').textContent + ': ' + row.querySelector('dd').textContent)
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      status.textContent = 'Реквизиты скопированы'
    } catch {
      status.textContent = 'Выделите и скопируйте реквизиты вручную.'
    }
  })
}
