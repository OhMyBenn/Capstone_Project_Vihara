// Regenerate with lunar-javascript@1.7.9. Traverse actual lunar months including leap months.
const { Solar } = require('lunar-javascript')
const { writeFileSync } = require('node:fs')
let lunar = Solar.fromYmd(2004, 4, 16).getLunar()
let day = lunar.next(1 - lunar.getDay()).getSolar()
const dates = []
while (day.getYear() <= 2099) {
  dates.push(day.toYmd())
  day = day.next(29)
  if (day.getLunar().getDay() !== 1) day = day.next(1)
  if (day.getLunar().getDay() !== 1) throw Error('Bulan tidak valid')
}
writeFileSync(__dirname + '/../database/cue-it.json', JSON.stringify(dates, null, 2) + '\n')
