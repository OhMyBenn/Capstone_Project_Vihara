import { FeedbackInbox } from './Feedback'
import TemplePhoto from './TemplePhoto'
import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import './manage.css'

import { Fields, prepare, newItem } from './Fields'
import { manageContent } from './api'
const tabs = { profile: 'Profil', events: 'Kegiatan', albums: 'Dokumentasi' }

function Editor({ content, setContent, token }) {
  const [tab, setTab] = useState('profile')
  const [selected, setSelected] = useState(0)
  const profile = tab === 'profile'
  const list = profile ? [content.profile] : content[tab]
  const item = list[selected]
  function change(key, value) {
    const updated = { ...item, [key]: value }
    setContent({
      ...content,
      [tab]: profile ? updated : list.map((row, i) => (i === selected ? updated : row)),
    })
  }
  function add() {
    const row = newItem(tab)
    setContent({ ...content, [tab]: [...list, row] })
    setSelected(list.length)
  }
  function remove() {
    if (!window.confirm('Hapus entri ini dari suntingan? Perubahan berlaku setelah disimpan.')) return
    setContent({ ...content, [tab]: list.filter((_, i) => i !== selected) })
    setSelected(0)
  }
  return (
    <>
      <div className="tabs">
        {Object.entries(tabs).map(([id, label]) => (
          <button
            key={id}
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id)
              setSelected(0)
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {!profile && (
        <div className="select-row">
          <select
            aria-label="Pilih entri"
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
          >
            {list.map((row, i) => (
              <option key={row.slug} value={i}>
                {row.title || 'Baru'} {row.uposatha ? '• Rutin' : row.date}
              </option>
            ))}
          </select>
          <button className="link" onClick={add}>
            <Plus size={17} /> Tambah
          </button>
          {item && (
            <button className="round" aria-label="Hapus entri" onClick={remove}>
              <Trash2 />
            </button>
          )}
        </div>
      )}
      {profile && <TemplePhoto token={token} />}
      {item && <Fields tab={tab} item={item} change={change} />}
    </>
  )
}

export default function Manage({ onWebsite }) {
  const [token, setToken] = useState('')
  const [data, setData] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  useEffect(() => {
    if (!dirty) return
    function warn(e) {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  async function request(e) {
    e.preventDefault()
    setMessage('')
    setBusy(true)
    try {
      const payload = data && {
        version: data.version,
        content: {
          profile: prepare(data.content.profile),
          events: data.content.events.map(prepare),
          albums: data.content.albums.map(prepare),
        },
      }
      const result = await manageContent(token, payload)
      setData(result)
      setDirty(false)
      if (data) setMessage('Perubahan tersimpan.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }
  function logout() {
    if (dirty && !window.confirm('Keluar tanpa menyimpan perubahan?')) return
    setToken('')
    setData(null)
    setMessage('')
    setDirty(false)
  }
  return (
    <main className="manage wrap">
      <a href="/" className="link">
        ← Beranda
      </a>
      <h2>Kelola Vihara Samantabhadra</h2>
      {data ? (
        <>
          <button
            className="button"
            disabled={busy || dirty}
            onClick={() => onWebsite({ token, ...data })}
          >
            Edit langsung di website
          </button>
          <FeedbackInbox token={token} />
          {dirty && <p>Simpan perubahan sebelum beralih ke website.</p>}
          <fieldset disabled={busy}>
            <Editor
              token={token}
              content={data.content}
              setContent={(content) => {
                setData({ ...data, content })
                setDirty(true)
                setMessage('')
              }}
            />
          </fieldset>
          <div className="save">
            <button className="button" disabled={!dirty || busy} onClick={request}>
              Simpan perubahan
            </button>
            <button className="link" disabled={busy} onClick={logout}>
              Keluar
            </button>
            <p role="status">{message}</p>
          </div>
        </>
      ) : (
        <form onSubmit={request}>
          <label>
            Kunci akses pengurus
            <input
              type="password"
              required
              autoComplete="current-password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </label>
          <button className="button" disabled={busy}>
            Masuk
          </button>
          <p role="status">{message}</p>
        </form>
      )}
    </main>
  )
}
