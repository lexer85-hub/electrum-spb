const model = document.querySelector('.model')
const zoom = model.querySelector('.visual button')
const picture = model.querySelector('.visual img')
if (zoom && picture) {
  zoom.onclick = () => picture.click()
  picture.tabIndex = -1
}
const quote = model.querySelector('.config .btn')
const flow = Number(new URLSearchParams(location.search).get('flow'))
const hasFlow = Number.isFinite(flow) && flow >= 1
const price = model.querySelector('.model-price')
const amount = price.querySelector('strong')
const caption = price.querySelector('span')
const basePrice = amount.textContent
const baseCaption = caption.textContent

function updateSelection() {
  const choice = model.querySelector('input:checked')
  if (!choice) return
  if (choice.dataset.request) {
    amount.textContent = choice.dataset.cost
    caption.textContent = choice.dataset.caption
    quote.href = choice.dataset.request
    return
  }
  const name = model.querySelector('.model-heading :is(h1,h2)').textContent
  const specs = []
  if (choice.dataset.optionFlow) {
    model.querySelector('[data-flow]').textContent = choice.dataset.optionFlow
    model.querySelector('[data-rise]').textContent = choice.value
    specs.push('Расход пара по спецификации: ' + choice.dataset.optionFlow)
  } else {
    model.querySelector('[data-pressure]').textContent = choice.dataset.optionPressure
    model.querySelector('[data-temp]').textContent = choice.dataset.optionTemp
    specs.push('Параметры исполнения: до ' + choice.dataset.optionPressure + ', до ' + choice.dataset.optionTemp)
    const extra = Number(choice.dataset.extra)
    const base = Number(price.dataset.base)
    const rubles = n => n.toLocaleString('ru-RU') + ' ₽'
    if (extra && base) {
      amount.textContent = 'от ' + rubles(base + extra)
      caption.textContent = 'Ориентировочная цена. ПК-02 ' + basePrice + ' + ' + rubles(extra) + ' за усиление. ' + price.dataset.vat
    } else {
      amount.textContent = basePrice
      caption.textContent = baseCaption
    }
  }
  const option = choice.dataset.optionFlow ? 'перегрев на ' + choice.value : choice.value + ' исполнение'
  const body = ['Здравствуйте!', '', 'Прошу направить коммерческое предложение на «' + name + '», ' + option + '.',
    ...specs, 'Требуемый расход пара: ' + (hasFlow ? flow : '___') + ' кг/ч',
    'Рабочее давление: ___ МПа', 'Город доставки: ___', '', 'Укажите, пожалуйста, стоимость и срок поставки.'].join('\r\n')
  quote.href = 'mailto:baltic@termal.ru?subject=' + encodeURIComponent('Запрос КП на «' + name + '», ' + option) + '&body=' + encodeURIComponent(body)
}
const options = model.querySelector('fieldset')
if (options) {
  options.addEventListener('change', updateSelection)
  window.addEventListener('pageshow', updateSelection)
  updateSelection()
} else if (hasFlow) {
  // For a model without published steam output, only pass on the buyer's requirement.
  const link = new URL(quote.href)
  const body = link.searchParams.get('body')
  if (body?.includes('Требуемый расход пара, кг/ч — ___')) {
    link.searchParams.set('body', body.replace('Требуемый расход пара, кг/ч — ___', 'Требуемый расход пара, кг/ч — ' + flow))
    quote.href = link.href.replace(/\+/g, '%20')
  }
}
