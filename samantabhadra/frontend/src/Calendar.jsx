import { useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { format, monthKey } from './utils'

const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

export default function Calendar({ events, today, onSelect }) {
  const first = events.find((item) => item.date >= today)?.date || today
  const [month, setMonth] = useState(first.slice(0, 7))
  const [year, number] = month.split('-').map(Number)
  const start = (new Date(year, number - 1, 1).getDay() + 6) % 7
  const days = new Date(year, number, 0).getDate()
  const agenda = events
    .flatMap((item) =>
      item.dates
        ? item.dates.filter((d) => d.date.startsWith(month)).map((d) => ({ ...item, ...d }))
        : item.date.startsWith(month)
          ? [item]
          : [],
    )
    .sort((a, b) => a.date.localeCompare(b.date) || Number(a.uposatha) - Number(b.uposatha))
  const shift = (diff) => setMonth(monthKey(new Date(year, number - 1 + diff, 1)))
  return (
    <div className="calendar">
      <p className="eyebrow">Kalender kegiatan</p>
      <div className="month">
        <button className="round" aria-label="Bulan sebelumnya" onClick={() => shift(-1)}>
          <ChevronLeft />
        </button>
        <h2 id="month-title" aria-live="polite">
          {format(month + '-01', { month: 'long', year: 'numeric' })}
        </h2>
        <button className="round" aria-label="Bulan berikutnya" onClick={() => shift(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="days">
        {weekdays.map((name) => (
          <strong key={name}>{name}</strong>
        ))}
        {Array.from({ length: start }, (_, i) => (
          <span key={'blank' + i} />
        ))}
        {Array.from({ length: days }, (_, i) => {
          const date = month + '-' + String(i + 1).padStart(2, '0')
          const entries = agenda.filter((item) => item.date === date)
          const event = entries[0]
          return event ? (
            <button
              key={date}
              className={entries.length > 1 ? 'multiple' : ''}
              title={entries.map((e) => e.title).join(', ')}
              aria-label={format(date) + ' ' + event.title}
              onClick={() => onSelect(event)}
            >
              {i + 1}
            </button>
          ) : (
            <span key={date} className={date === today ? 'today' : ''}>
              {i + 1}
            </span>
          )
        })}
      </div>
      <div className="month-events">
        {agenda.map((event) => (
          <button key={event.slug + event.date} onClick={() => onSelect(event)}>
            <b>{event.date.slice(-2)}</b>
            <span>
              {event.title}
              {event.phase && <small>{event.phase}</small>}
              {event.sample && <small>Tanggal acuan</small>}
            </span>
            <ArrowRight size={18} />
          </button>
        ))}
        {!agenda.length && <p>Belum ada kegiatan pada bulan ini.</p>}
      </div>
      <button className="link" onClick={() => setMonth(today.slice(0, 7))}>
        Bulan ini
      </button>
    </div>
  )
}
