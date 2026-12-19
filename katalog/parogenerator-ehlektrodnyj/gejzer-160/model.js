const model = document.querySelector('.model')
const zoom = model.querySelector('.visual button')
const picture = model.querySelector('.visual img')
zoom.onclick = () => picture.click()
picture.tabIndex = -1
const quote = model.querySelector('.btn')
model.querySelector('fieldset').onchange = () => {
  const choice = model.querySelector('input:checked')
  const reinforced = choice.value === 'усиленное'
  model.querySelector('[data-pressure]').textContent = reinforced ? '1,0 МПа' : '0,6 МПа'
  model.querySelector('[data-temp]').textContent = reinforced ? '180 °C' : '160 °C'
  quote.href = 'mailto:baltic@termal.ru?subject=' + encodeURIComponent('Запрос КП на «Гейзер-160», ' + choice.value + ' исполнение')
}
