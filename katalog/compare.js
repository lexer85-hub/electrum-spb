// Both the picker and the series table describe the standard configuration.
function compareSteam(container, models, saved) {
  if (models.length < 2) return
  const details = document.createElement('details')
  details.innerHTML = '<summary>Сравнить две модели</summary><div class="compare-select"></div><div class="compare-values" aria-live="polite"></div>'
  container.append(details)
  const controls = details.querySelector('.compare-select')
  const values = details.querySelector('.compare-values')
  const selects = ['Первая модель', 'Вторая модель'].map((label, index) => {
    const select = document.createElement('select')
    select.setAttribute('aria-label', label)
    for (const item of models) select.add(new Option(item.name, item.name))
    select.selectedIndex = index
    if (models.some(item => item.name === saved?.names[index])) select.value = saved.names[index]
    controls.append(select)
    return select
  })
  function render() {
    const pair = selects.map((select, i) => {
      for (const option of select.options) option.disabled = option.value === selects[1 - i].value
      return models[select.selectedIndex]
    })
    values.replaceChildren()
    const common = document.createElement('p')
    const fields = [['heat', 'Нагрев'], ['power', 'Мощность'], ['output', 'Подача пара'], ['weight', 'Масса комплекта'], ['price', 'Базовая цена']]
    const shared = []
    const row = document.createElement('div')
    row.className = 'compare-grid'
    const known = pair.every(item => item.output)
    if (known && !container.dataset.kind) shared.push('ПК-02', 'до 0,6 МПа', 'до 160 °C')
    for (const [key,label] of fields) {
      if (key === 'heat' && container.dataset.kind) continue
      if (!pair.some(item => item[key])) continue
      if (key !== 'price' && pair[0][key] === pair[1][key]) {
        shared.push(label + ' — ' + pair[0][key])
        continue
      }
      const heading = document.createElement('div')
      heading.textContent = label
      row.append(heading)
      for (const item of pair) {
        const value = document.createElement('b')
        value.textContent = item[key] || 'Уточнить'
        row.append(value)
      }
    }
    for (const item of pair) {
      const link = document.createElement('a')
      link.href = item.url
      link.textContent = 'Открыть модель'
      link.setAttribute('aria-label', 'Открыть модель «' + item.name + '»')
      row.append(link)
    }
    common.textContent = shared.join(' · ')
    if (shared.length) values.append(common)
    values.append(row)
  }
  controls.addEventListener('change', render)
  render()
  details.open = Boolean(saved?.open)
  return () => ({open:details.open, names:selects.map(select => select.value)})
}

;(() => {
  const box = document.querySelector('.compare[data-kind]')
  if (!box) return
  // Reuse the published table, including the missing values for the 240 kW model.
  const table = document.querySelector('.full-spec table')
  const rows = [...table.tBodies[0].rows]
  const metric = (label, i, unit) => {
    const value = rows.find(row => row.cells[0].textContent.includes(label))?.cells[i + 1].textContent.trim()
    return value && value !== '—' ? value + ' ' + unit : ''
  }
  const models = [...document.querySelectorAll('.price-rows a')].map((link,i) => ({
    name:link.querySelector('strong').textContent, url:link.href,
    heat:box.dataset.kind === '1' ? 'Электродный' : 'ТЭНовый',
    power:metric('мощность', i, 'кВт'), output:metric('Паропроизводительность', i, 'кг/ч'),
    weight:metric('Масса комплекта', i, 'кг'), price:link.querySelector('b').textContent
  }))
  compareSteam(box, models)
})()
