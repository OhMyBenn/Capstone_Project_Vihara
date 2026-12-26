import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Clock3, Copy, MessageCircle, Reply, Search, Send, X } from 'lucide-react'
import { checkFeedback, replyFeedback } from './api'
import { format } from './utils'

function timestamp(value) {
  return format(value.slice(0, 10)) + ', ' + value.slice(11, 16) + ' WIB'
}

export function Receipt({ code }) {
  const [status, setStatus] = useState('')
  const input = useRef(null)

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('Kode disalin')
    } catch {
      input.current.focus()
      input.current.select()
      setStatus('Salin kode yang sudah dipilih secara manual.')
    }
  }

  return (
    <div className="receipt">
      <label htmlFor="private-code">Kode pribadi Anda</label>
      <div className="receipt-row">
        <input ref={input} id="private-code" value={code} readOnly onFocus={(e) => e.target.select()} />
        <button type="button" onClick={copy}>
          {status === 'Kode disalin' ? <Check size={16} /> : <Copy size={16} />} Salin
        </button>
      </div>
      {status && <small role="status">{status}</small>}
      <p>
        Simpan kode ini untuk <b>Cek balasan</b> di bagian bawah website. Kode hanya ditampilkan sekali.
        Siapa pun yang memilikinya bisa membaca balasan.
      </p>
    </div>
  )
}

export function CheckReply({ initialCode }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="link check-reply" onClick={() => setOpen(true)}>
        <MessageCircle size={19} />
        Cek balasan
      </button>
      {open &&
        createPortal(
          <LookupDialog initialCode={initialCode} close={() => setOpen(false)} />,
          document.body,
        )}
    </>
  )
}

function LookupDialog({ initialCode = '', close }) {
  const dialog = useRef(null)
  const [code, setCode] = useState(initialCode)
  const [entry, setEntry] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    dialog.current.showModal()
  }, [])

  async function check(e) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    setEntry(null)
    try {
      setEntry(await checkFeedback(code.trim()))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog
      className="feedback-inbox lookup-dialog"
      ref={dialog}
      onClose={close}
      aria-labelledby="lookup-title"
    >
      <div className="inbox-head">
        <h2 id="lookup-title">Cek balasan</h2>
        <button className="round" aria-label="Tutup cek balasan" onClick={() => dialog.current.close()}>
          <X size={18} />
        </button>
      </div>
      <p>Masukkan kode yang Anda terima setelah mengirim kritik atau saran.</p>
      <form onSubmit={check}>
        <label>
          Kode pribadi
          <input
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="characters"
            placeholder="XXXXXX-XXXXXX-XXXXXX-XXXXXX"
            maxLength={50}
            value={code}
            readOnly={busy}
            required
            onChange={(e) => {
              setCode(e.target.value)
              setEntry(null)
              setError('')
            }}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="button" disabled={busy}>
          <Search size={17} />
          {busy ? 'Memeriksa…' : entry ? 'Periksa lagi' : 'Lihat balasan'}
        </button>
      </form>
      <div role="status">
        {entry &&
          (entry.reply ? (
            <Answer entry={entry} />
          ) : (
            <div className="answer pending">
              <strong>
                <Clock3 size={17} />
                Menunggu balasan
              </strong>
              <p>Masukan Anda sudah diterima. Silakan cek kembali nanti dengan kode yang sama.</p>
              <small>Dikirim {timestamp(entry.created_at)}</small>
            </div>
          ))}
      </div>
    </dialog>
  )
}

function Answer({ entry }) {
  return (
    <div className="answer">
      <strong>
        <Reply size={17} />
        Balasan pengurus
      </strong>
      <p>{entry.reply}</p>
      <small>{timestamp(entry.replied_at)}</small>
    </div>
  )
}

export function ReplyEditor({ token, item, onAnswered }) {
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (item.reply) return <Answer entry={item} />
  if (!item.has_receipt)
    return <small className="legacy-note">Arsip tanpa kode pribadi. Balasan tidak tersedia.</small>
  if (!editing)
    return (
      <button className="link reply-start" onClick={() => setEditing(true)}>
        <Reply size={17} />
        Balas
      </button>
    )

  async function submit(e) {
    e.preventDefault()
    if (busy) return
    if (!text.trim()) return setError('Tuliskan balasan untuk pengunjung.')
    setBusy(true)
    setError('')
    try {
      const answer = await replyFeedback(token, item.id, text.trim())
      onAnswered(item.id, answer)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="reply-form" onSubmit={submit}>
      <label>
        Balasan untuk pengunjung
        <textarea
          autoFocus
          rows={4}
          maxLength={2000}
          placeholder="Tuliskan balasan Anda…"
          value={text}
          required
          disabled={busy}
          onChange={(e) => {
            setText(e.target.value)
            setError('')
          }}
        />
      </label>
      <div className="reply-help">
        <small>Setelah dikirim, balasan tidak bisa diubah.</small>
        <small>{text.length} / 2000</small>
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="reply-actions">
        <button
          type="button"
          className="link"
          disabled={busy}
          onClick={() => {
            setEditing(false)
            setError('')
          }}
        >
          Batal
        </button>
        <button className="button" disabled={busy}>
          {busy ? 'Mengirim…' : 'Kirim balasan'}
          <Send size={16} />
        </button>
      </div>
    </form>
  )
}