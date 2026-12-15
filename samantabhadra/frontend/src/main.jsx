import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Images,
  MapPin,
  Menu,
  X,
  Pencil,
  Plus,
  Eye,
  LogOut,
  LockKeyhole,
  ImagePlus,
} from 'lucide-react'
import '@fontsource-variable/dm-sans'
import '@fontsource/lora/latin-500.css'
import '@fontsource/lora/latin-600.css'
import { format, sections } from './utils'
import Details, { DriveLink } from './Details'
import { templePhotoUrl } from './TemplePhoto'
import './style.css'
import EditDialog from './EditDialog'
import Feedback from './Feedback'
import { demo, readWebsite, manageContent } from './api'

function Brand({ name }) {
  return (
    <a className="brand" href="#beranda" aria-label={name}>
      <img src="/lotus.svg" alt="" />
      <span>
        {name.startsWith('Vihara ') ? (
          <>
            <small>Vihara</small>
            {name.slice(7)}
          </>
        ) : (
          name
        )}
      </span>
    </a>
  )
}

function Header({ name, openCalendar, admin, preview, togglePreview, logout }) {
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState('beranda')
  useEffect(() => {
    function update() {
      const visible = [...document.querySelectorAll('main > section')].filter(
        (el) => el.getBoundingClientRect().top <= innerHeight * 0.35,
      )
      setActive(visible.at(-1)?.id || 'beranda')
    }
    function escape(e) {
      if (e.key === 'Escape') setMenu(false)
    }
    update()
    window.addEventListener('scroll', update)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('keydown', escape)
    }
  }, [])
  return (
    <header>
      {admin && (
        <div className="admin-bar">
          <div className="wrap">
            <span>
              <Pencil size={15} />
              {demo ? 'Demo lokal' : preview ? 'Pratinjau' : 'Mode edit'}
            </span>
            <button onClick={togglePreview}>
              {preview ? <Pencil size={16} /> : <Eye size={16} />}
              {preview ? 'Edit halaman' : 'Pratinjau'}
            </button>
            <button onClick={logout}>
              <LogOut size={16} />
              Keluar
            </button>
          </div>
        </div>
      )}
      <div
        className="wrap header"
        onClick={(e) => {
          if (e.target.closest('a')) setMenu(false)
        }}
      >
        <Brand name={name} />
        <nav className={menu ? 'open' : ''} id="navigation" aria-label="Menu utama">
          {sections.map(([id, label]) => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <button
          className="button calendar-button"
          aria-label="Kalender Kegiatan"
          onClick={() => {
            setMenu(false)
            openCalendar()
          }}
        >
          <CalendarDays size={18} /> Kalender<span> Kegiatan</span>
        </button>
        <button
          className="menu-button"
          aria-expanded={menu}
          aria-controls="navigation"
          aria-label="Menu"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
      {menu && <div className="shade" onClick={() => setMenu(false)} />}
    </header>
  )
}

function Hero({ photo, profile, edit }) {
  return (
    <section className="hero" id="beranda">
      <img
        className="hero-photo"
        width="1600"
        height="1200"
        src={photo}
        fetchPriority="high"
        alt="Tampak depan Vihara Samantabhadra di Palembang"
      />
      <div className="wrap">
        <p className="eyebrow">Selamat datang di</p>
        <h1>
          {profile?.name && profile.name !== 'Vihara Samantabhadra' ? (
            <span className="custom-title">{profile.name}</span>
          ) : (
            <>
              Vihara <span>Samantabhadra</span>
            </>
          )}
        </h1>
        <p className="subtitle">
          {profile?.subtitle ||
            'Tempat umat Buddha di Palembang beribadah, belajar Dharma, dan menumbuhkan cinta kasih sejak 2004.'}
        </p>
        <div className="actions">
          <a href="#profil" className="button">
            Tentang Vihara <ArrowRight size={19} />
          </a>
          <a href="#kegiatan" className="button secondary">
            <CalendarDays size={18} /> Lihat Kegiatan
          </a>
        </div>
        {edit && (
          <div className="hero-tools">
            <button className="edit-tool" onClick={() => edit('home')}>
              <Pencil size={15} />
              Edit beranda
            </button>
            {!demo && (
              <button className="edit-tool" onClick={() => edit('photo')}>
                <ImagePlus size={16} />
                Ganti foto
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

function Card({ item, album, onSelect }) {
  return (
    <button className={album ? 'card album' : 'card'} onClick={() => onSelect({ item, album })}>
      <div className="cover">
        <img loading={album ? 'lazy' : 'eager'} src={item.image} alt="" />
        {album ? (
          <Images className="album-icon" />
        ) : (
          <time className="stamp" dateTime={item.date}>
            <b>{item.date.slice(-2)}</b>
            {format(item.date, { month: 'short' })}
          </time>
        )}
      </div>
      <div className="caption">
        <div className="meta">
          {album ? (
            <>
              <CalendarDays size={15} />
              {format(item.date)}
            </>
          ) : (
            <>
              {item.time ? <Clock3 size={15} /> : <CalendarDays size={15} />}
              {item.time || format(item.date)}
              {item.time && ' · ' + item.date.slice(0, 4)}
            </>
          )}
          {item.phase && <small>{item.phase}</small>}
          {item.sample && <small>{album ? 'Ilustrasi' : 'Tanggal acuan'}</small>}
        </div>
        <div className="card-title">
          <h3>{item.title}</h3>
          <ArrowUpRight size={21} />
        </div>
      </div>
    </button>
  )
}

function Collection({ data, album = false, onSelect, edit }) {
  const section = album ? 'albums' : 'events'
  const [all, setAll] = useState(false)
  const upcoming = data.events.filter((item) => item.date >= data.today)
  const items = album ? data.albums : all || !upcoming.length ? data.events : upcoming
  const total = album ? data.albums.length : data.events.length
  const expandable = total > 3 || (!album && upcoming.length > 0 && upcoming.length < total)
  return (
    <section id={album ? 'dokumentasi' : 'kegiatan'} className="section wrap">
      <div className="section-head">
        <div>
          <p className="eyebrow">{album ? '12 bulan terakhir' : 'Agenda Vihara'}</p>
          <h2>
            {album
              ? 'Dokumentasi Kegiatan'
              : all || !upcoming.length
                ? 'Semua Kegiatan'
                : 'Kegiatan Mendatang'}
          </h2>
        </div>
        {expandable && (
          <button className="link" aria-expanded={all} onClick={() => setAll(!all)}>
            {all ? 'Tampilkan Ringkas' : 'Lihat Semua'}
            {all ? <ArrowUp size={18} /> : <ArrowRight size={19} />}
          </button>
        )}
      </div>
      {edit && (
        <button className="edit-tool" onClick={() => edit(section)}>
          <Plus size={17} />
          {album ? 'Tambah album' : 'Tambah kegiatan'}
        </button>
      )}
      <div className="grid">
        {items.slice(0, all ? items.length : 3).map((item) => (
          <div className="card-slot" key={item.slug}>
            <Card {...{ item, album, onSelect }} />
            {edit && (
              <button
                className="edit-tool"
                aria-label={'Edit ' + item.title}
                onClick={() => edit(section, item.slug)}
              >
                <Pencil size={15} />
                Edit
              </button>
            )}
          </div>
        ))}
      </div>
      {!total && <p>Belum ada {album ? 'dokumentasi dalam 12 bulan terakhir' : 'jadwal kegiatan'}.</p>}
      {album && <DriveLink folder={data.profile.drive_folder} />}
    </section>
  )
}

function Profile({ profile, photo, edit }) {
  return (
    <section id="profil" className="profile">
      <div className="wrap">
        <figure className="profile-photo">
          <img
            src={photo}
            width="1600"
            height="1200"
            loading="lazy"
            alt="Gedung Vihara Samantabhadra, Palembang"
          />
        </figure>
        <div>
          <p className="eyebrow">Profil Vihara</p>
          <h2>{profile.name}</h2>
          <div className="profile-info">
            {profile.address && (
              <span>
                <MapPin size={17} />
                {profile.address}
              </span>
            )}
            {profile.established && (
              <span>
                <CalendarDays size={17} />
                Berdiri {profile.established}
              </span>
            )}
          </div>
          {edit && (
            <button className="edit-tool" onClick={() => edit('profile')}>
              <Pencil size={15} />
              Edit profil
            </button>
          )}
          <h3>Sejarah vihara</h3>
          <p>{profile.intro}</p>
          <p>
            {profile.history ||
              'Riwayat pendirian vihara masih menunggu keterangan resmi dari pengurus.'}
          </p>
          {!profile.established && <p>Tahun berdiri belum dikonfirmasi.</p>}
        </div>
      </div>
    </section>
  )
}

function App({ initialSession = null }) {
  const [session, setSession] = useState(initialSession)
  const [preview, setPreview] = useState(false)
  const [target, setTarget] = useState(null)
  const [notice, setNotice] = useState('')
  const editing = !!session && !preview
  function startEdit(section, slug) {
    setView(null)
    setTarget({ section, slug })
  }
  const edit = editing ? startEdit : null
  function commit(next, message) {
    setSession(next)
    setData((current) => ({ ...current, ...next.published }))
    setTarget(null)
    setNotice(demo ? 'Demo sementara. Muat ulang untuk mengatur ulang.' : message)
    if (!session) window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function logout() {
    setSession(null)
    setPreview(false)
    setNotice('Anda sudah keluar dari mode edit.')
  }
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3200)
    return () => clearTimeout(timer)
  }, [notice])

  const [data, setData] = useState(null)
  const name = data?.profile.name || 'Vihara Samantabhadra'
  useEffect(() => {
    document.title = name
  }, [name])
  const photo = templePhotoUrl(data?.photo) || '/images/vihara-samantabhadra.jpg'
  const [error, setError] = useState(false)
  const [view, setView] = useState(null)
  useEffect(() => {
    let ignore = false
    readWebsite()
      .then((json) => {
        if (ignore) return
        if (!json.profile) throw new Error()
        setData(json)
        if (location.hash)
          requestAnimationFrame(() =>
            document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }),
          )
      })
      .catch(() => {
        if (!ignore) setError(true)
      })
    return () => {
      ignore = true
    }
  }, [])
  async function login() {
    if (demo) commit(await manageContent(), 'Demo sementara. Muat ulang untuk mengatur ulang.')
    else startEdit('login')
  }
  return (
    <>
      <Header
        name={name}
        openCalendar={() => setView({ calendar: true })}
        admin={!!session}
        preview={preview}
        togglePreview={() => setPreview(!preview)}
        logout={logout}
      />
      {notice && (
        <div className="admin-toast" role="status">
          {notice}
        </div>
      )}
      <main>
        <Hero photo={photo} profile={data?.profile} edit={edit} />
        {data ? (
          <>
            <Collection edit={edit} data={data} onSelect={setView} />
            <Profile edit={edit} profile={data.profile} photo={photo} />
            <Collection edit={edit} data={data} onSelect={setView} album />
          </>
        ) : (
          <div className="status wrap" role="status">
            {error ? (
              <>
                Informasi vihara belum dapat dimuat.{' '}
                <button className="link" onClick={() => location.reload()}>
                  Coba lagi
                </button>
              </>
            ) : (
              'Memuat informasi vihara…'
            )}
          </div>
        )}
      </main>
      <footer>
        <Feedback events={data?.events ?? []} admin={editing} token={session?.token} />
        <div className="wrap">
          <Brand name={name} />
          <p>
            © {new Date().getFullYear()} {name}
          </p>
          {!session && data && (
            <button className="admin-login" onClick={login}>
              <LockKeyhole size={15} />
              {demo ? 'Coba mode edit' : 'Masuk admin'}
            </button>
          )}
          <a href="#beranda" className="link">
            Kembali ke atas <ArrowUp size={18} />
          </a>
        </div>
      </footer>
      {view && data && <Details {...{ view, setView, data, edit }} />}
      {target && (
        <EditDialog
          target={target}
          session={session}
          onClose={() => setTarget(null)}
          onCommit={commit}
          onPhoto={(version) => {
            setData((current) => ({ ...current, photo: version }))
            setTarget(null)
            setNotice('Foto vihara diperbarui.')
          }}
        />
      )}
    </>
  )
}

const root = createRoot(document.getElementById('root'))
if (location.pathname.replace(/\/$/, '') === '/kelola') {
  import('./Manage').then(({ default: Manage }) =>
    root.render(
      <Manage
        onWebsite={(session) => {
          history.replaceState(null, '', '/')
          root.render(<App initialSession={session} />)
          window.scrollTo(0, 0)
        }}
      />,
    ),
  )
} else {
  root.render(<App />)
}
