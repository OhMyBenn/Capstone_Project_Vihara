import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, Pencil, X } from 'lucide-react'
import Calendar from './Calendar'
import { format } from './utils'

export function DriveLink({ folder }) {
  if (!folder) return null
  return (
    <a
      className="button"
      href={'https://drive.google.com/drive/folders/' + folder}
      target="_blank"
      rel="noopener noreferrer"
    >
      Buka Google Drive <ArrowUpRight size={18} />
    </a>
  )
}

function Album({ item, edit }) {
  return (
    <>
      <img className="detail-image" src={item.image} alt={item.title} />
      <div className="detail-body">
        {edit && (
          <button className="edit-tool" onClick={() => edit('albums', item.slug)}>
            <Pencil size={15} />
            Edit album
          </button>
        )}
        <p className="eyebrow">{item.sample ? 'Contoh album' : 'Dokumentasi'}</p>
        <h2 id="dialog-title">{item.title}</h2>
        <p className="when">
          <CalendarDays />
          {format(item.date)}
        </p>
        <p>{item.description}</p>
        {item.sample && (
          <small>Gambar ilustrasi. Dokumentasi asli belum tersedia untuk album ini.</small>
        )}
        {item.drive_folder && (
          <>
            <DriveLink folder={item.drive_folder} />
            <iframe
              title={'Isi album ' + item.title}
              loading="lazy"
              src={'https://drive.google.com/embeddedfolderview?id=' + item.drive_folder + '#grid'}
            />
          </>
        )}
      </div>
    </>
  )
}

function Event({ item, onBack, edit }) {
  return (
    <>
      <img className="detail-image" src={item.image} alt="" />
      {onBack && (
        <button onClick={onBack} className="round back" aria-label="Kembali ke kalender">
          <ArrowLeft />
        </button>
      )}
      <div className="detail-body">
        {edit && (
          <button className="edit-tool" onClick={() => edit('events', item.slug)}>
            <Pencil size={15} />
            Edit kegiatan
          </button>
        )}
        <p className="eyebrow">{item.phase || (item.sample ? 'Tanggal acuan' : 'Agenda vihara')}</p>
        <h2 id="dialog-title">{item.title}</h2>
        <p className="when">
          <CalendarDays />
          {format(item.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          {item.time && (
            <span>
              <Clock3 />
              {item.time}
            </span>
          )}
        </p>
        <p>{item.observance}</p>
        {item.uposatha && (
          <div className="upcoming">
            <h3>Jadwal Uposatha berikutnya</h3>
            {item.dates
              .filter((d) => d.date > item.date)
              .slice(0, 4)
              .map((d) => (
                <div key={d.date}>
                  <span>{d.phase}</span>
                  {format(d.date)}
                </div>
              ))}
          </div>
        )}
        <h3>{item.uposatha ? 'Makna Uposatha' : 'Makna perayaan'}</h3>
        <p>{item.meaning}</p>
        <h3>{item.uposatha ? 'Persiapan kebaktian' : 'Menjelang perayaan'}</h3>
        <ul>
          {item.preparations.map((text, i) => (
            <li key={i}>{text}</li>
          ))}
        </ul>
        <h3>{item.uposatha ? 'Saat kebaktian' : 'Pada hari perayaan'}</h3>
        <p>{item.activities}</p>
        {item.sample && (
          <small>
            Tanggal dan rangkaian kegiatan ini merupakan acuan. Jadwal resmi perayaan di vihara menunggu
            pengumuman pengurus.
          </small>
        )}
      </div>
    </>
  )
}

export default function Details({ view, setView, data, edit }) {
  const ref = useRef(null)
  const { item, calendar, album } = view
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  useEffect(() => {
    ref.current.scrollTop = 0
  }, [item])
  const close = () => setView(null)
  return (
    <dialog
      ref={ref}
      aria-labelledby={item ? 'dialog-title' : 'month-title'}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="panel">
        <div className="close-wrap">
          <button className="round close" aria-label="Tutup" onClick={close}>
            <X />
          </button>
        </div>
        {calendar && (
          <div hidden={!!item}>
            <Calendar
              events={data.events}
              today={data.today}
              onSelect={(event) => setView({ calendar: true, item: event })}
            />
          </div>
        )}
        {item &&
          (album ? (
            <Album edit={edit} item={item} />
          ) : (
            <Event
              edit={edit}
              item={item}
              onBack={calendar ? () => setView({ calendar: true }) : null}
            />
          ))}
      </div>
    </dialog>
  )
}
