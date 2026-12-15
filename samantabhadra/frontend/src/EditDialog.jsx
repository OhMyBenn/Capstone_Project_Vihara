import { useEffect, useRef, useState } from 'react'
import { Check, LockKeyhole, Trash2, X } from 'lucide-react'
import { Fields, prepare, newItem } from './Fields'
import { manageContent, demo } from './api'
import TemplePhoto from './TemplePhoto'
import './manage.css'
import './editing.css'

const labels = {
  login: 'Masuk admin',
  home: 'Edit beranda',
  profile: 'Edit profil vihara',
  photo: 'Ganti foto vihara',
  events: 'kegiatan',
  albums: 'album',
}

export default function EditDialog({ target, session, onClose, onCommit, onPhoto }) {
  const { section, slug } = target
  const login = section === 'login'
  const photo = section === 'photo'
  const tab = section === 'home' ? 'profile' : section
  const collection = tab === 'events' || tab === 'albums'
  const title = collection ? (slug ? 'Edit ' : 'Tambah ') + labels[tab] : labels[section]
  const ref = useRef(null)
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [dirty, setDirty] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [item, setItem] = useState(() => {
    if (login || photo) return null
    if (!collection) return session.content.profile
    // Calendar occurrences share one original record, including its start date.
    return slug ? session.content[tab].find((row) => row.slug === slug) : newItem(tab)
  })

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('input, textarea')?.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])
  useEffect(() => {
    if (!dirty) return
    const warn = (e) => {
      e.preventDefault()
      e.returnValue = true
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function cancel() {
    if (busy) return
    if (deleting) {
      setDeleting(false)
      return
    }
    if (!dirty || window.confirm('Batalkan perubahan yang belum disimpan?')) onClose()
  }

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    try {
      if (login) {
        const result = await manageContent(key)
        onCommit({ token: key.trim(), ...result }, 'Mode edit aktif.')
        return
      }
      const content = { ...session.content }
      const record = prepare(item)
      if (!collection) content.profile = record
      else if (deleting) content[tab] = content[tab].filter((row) => row.slug !== slug)
      else if (!slug) content[tab] = [...content[tab], record]
      else content[tab] = content[tab].map((row) => (row.slug === slug ? record : row))
      const result = await manageContent(session.token, { content, version: session.version })
      const archived =
        tab === 'albums' && !deleting && !result.published.albums.some((row) => row.slug === record.slug)
      const status = deleting
        ? 'Entri dihapus.'
        : archived
          ? 'Album tersimpan di luar rentang 12 bulan.'
          : 'Perubahan tersimpan.'
      onCommit({ token: session.token, ...result }, status)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <dialog
      className="edit-dialog"
      ref={ref}
      aria-labelledby="edit-title"
      onCancel={(e) => {
        e.preventDefault()
        cancel()
      }}
      onClick={(e) => {
        if (e.target === ref.current) cancel()
      }}
    >
      <div className="edit-head">
        <h2 id="edit-title">{deleting ? 'Hapus ' + labels[tab] + '?' : title}</h2>
        <button disabled={busy} className="round" aria-label="Tutup" onClick={cancel}>
          <X />
        </button>
      </div>
      {photo ? (
        <div className="manage editor-body">
          <TemplePhoto token={session.token} onUploaded={onPhoto} onBusy={setBusy} />
        </div>
      ) : (
        <form className="manage edit-form" onSubmit={submit}>
          <fieldset className="editor-body" disabled={busy}>
            {login ? (
              <>
                <p>Masuk untuk mengubah informasi langsung di halaman website.</p>
                <label>
                  Kunci akses pengurus
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={key}
                    onChange={(e) => setKey(e.target.value)}
                  />
                </label>
              </>
            ) : !item ? (
              <p>Entri ini sudah berubah. Silakan muat ulang halaman.</p>
            ) : deleting ? (
              <p>
                “{item.title}” akan dihapus{item.uposatha ? ' beserta seluruh pengulangannya' : ''}.
                Tindakan ini tidak bisa dibatalkan.
              </p>
            ) : (
              <>
                {item.uposatha && <p>Perubahan berlaku untuk semua jadwal Cue It dan Cap Go.</p>}
                <Fields
                  tab={tab}
                  section={section}
                  item={item}
                  change={(name, value) => {
                    setDirty(true)
                    setError('')
                    setItem({ ...item, [name]: value })
                  }}
                />
              </>
            )}
          </fieldset>
          <div className="edit-actions">
            {error && <p role="alert">{error}</p>}
            {slug && !deleting && item && (
              <button
                type="button"
                aria-label={'Hapus ' + labels[tab]}
                className="delete-item"
                disabled={busy}
                onClick={() => {
                  setDeleting(true)
                  setError('')
                }}
              >
                <Trash2 size={18} /> <span>Hapus</span>
              </button>
            )}
            <button type="button" className="link" disabled={busy} onClick={cancel}>
              Batal
            </button>
            <button type="submit" className="button" disabled={busy || (!login && !deleting && !dirty)}>
              {login ? <LockKeyhole size={16} /> : deleting ? <Trash2 size={16} /> : <Check size={17} />}
              {busy
                ? 'Memproses…'
                : login
                  ? 'Masuk'
                  : deleting
                    ? 'Ya, hapus'
                    : demo
                      ? 'Terapkan'
                      : 'Simpan perubahan'}
            </button>
          </div>
        </form>
      )}
    </dialog>
  )
}
