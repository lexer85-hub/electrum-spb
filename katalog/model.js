const model = document.querySelector('.model')
const zoom = model.querySelector('.visual button')
const picture = model.querySelector('.visual img')
if (zoom && picture) {
  zoom.onclick = () => picture.click()
  picture.tabIndex = -1
}
const quote = model.querySelector('.btn')
const flow = Number(new URLSearchParams(location.search).get('flow'))
function updateSelection() {
  const choice = model.querySelector('input:checked')
  if (!choice) return
  if (choice.dataset.request) {
    model.querySelector('.model-price strong').textContent = choice.dataset.cost
    model.querySelector('.model-price span').textContent = choice.dataset.caption
    quote.href = choice.dataset.request
    return
  }
  const name = model.querySelector('h1').textContent
  if (choice.dataset.optionFlow) {
    model.querySelector('[data-flow]').textContent = choice.dataset.optionFlow
    model.querySelector('[data-rise]').textContent = choice.value
  } else {
    model.querySelector('[data-pressure]').textContent = choice.dataset.optionPressure
    model.querySelector('[data-temp]').textContent = choice.dataset.optionTemp
  }
  const option = choice.dataset.optionFlow ? 'перегрев на ' + choice.value : choice.value + ' исполнение'
  const body = ['Здравствуйте!', '', 'Прошу направить коммерческое предложение на «' + name + '», ' + option + '.',
    'Требуемый расход пара: ' + (Number.isFinite(flow) && flow >= 1 ? flow + ' кг/ч' : '___ кг/ч'),
    'Рабочее давление: ___ МПа', 'Город доставки: ___', '', 'Укажите, пожалуйста, стоимость и срок поставки.'].join('\r\n')
  quote.href = 'mailto:baltic@termal.ru?subject=' + encodeURIComponent('Запрос КП на «' + name + '», ' + option) + '&body=' + encodeURIComponent(body)
}
const options = model.querySelector('fieldset')
if (options) {
  options.addEventListener('change', updateSelection)
  window.addEventListener('pageshow', updateSelection)
  updateSelection()
}
