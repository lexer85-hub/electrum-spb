const model = document.querySelector('.model')
const zoom = model.querySelector('.visual button')
const picture = model.querySelector('.visual img')
zoom.onclick = () => picture.click()
picture.tabIndex = -1
const quote = model.querySelector('.btn')
function updateSelection() {
  const choice = model.querySelector('input:checked')
  const name = model.querySelector('h1').textContent
  if (choice.dataset.optionFlow) {
    model.querySelector('[data-flow]').textContent = choice.dataset.optionFlow
    model.querySelector('[data-rise]').textContent = choice.value
  } else {
    model.querySelector('[data-pressure]').textContent = choice.dataset.optionPressure
    model.querySelector('[data-temp]').textContent = choice.dataset.optionTemp
  }
  const option = choice.dataset.optionFlow ? 'перегрев на ' + choice.value : choice.value + ' исполнение'
  quote.href = 'mailto:baltic@termal.ru?subject=' + encodeURIComponent('Запрос КП на «' + name + '», ' + option)
}
model.querySelector('fieldset').onchange = updateSelection
window.addEventListener('pageshow', updateSelection)
updateSelection()
