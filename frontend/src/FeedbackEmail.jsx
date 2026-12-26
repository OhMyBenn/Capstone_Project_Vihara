import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CircleCheck, LockKeyhole, Mail, MailCheck, X } from 'lucide-react'
import { confirmEmail, demo, requestEmail } from './api'
import './feedbackEmail.css'

function EmailDialog({ busy, close, children }) {
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
  }, [])
  return createPortal(
    <dialog
      className="email-dialog"
      ref={ref}
      aria-labelledby="email-title"
      onCancel={(e) => {
        if (busy) e.preventDefault()
      }}
      onClose={close}
    >
      <button
        type="button"
        disabled={busy}
        aria-label="Tutup"
        className="round email-close"
        onClick={() => ref.current.close()}
      >
        <X size={18} />
      </button>
      {children}
    </dialog>,
    document.body,
  )
}

export function EmailOffer({ setup }) {
  const [open, setOpen] = useState(true)
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [demoToken, setDemoToken] = useState('')
  function close() {
    setOpen(false)
    setError('')
  }
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    try {
      const result = await requestEmail(setup, email.trim())
      setSent(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {setup && (
        <button className="link" onClick={() => setOpen(true)}>
          <Mail size={17} />
          {sent ? 'Periksa email verifikasi' : 'Terima balasan via email'}
        </button>
      )}
      {open && (
        <EmailDialog close={close} busy={busy}>
          {sent ? (
            <>
              <span className="email-caption">
                <MailCheck size={19} />
                {demo ? 'Simulasi offline' : 'Verifikasi email'}
              </span>
              <h2 id="email-title">Periksa kotak masuk Anda</h2>
              <p>
                {demo ? 'Simulasi verifikasi untuk ' : 'Kami mengirim tautan ke '}
                <b>{email.trim()}</b>. Buka tautan dan pilih <b>Verifikasi email saya</b> dalam 30 menit.
              </p>
              <p className="email-note">
                {demo
                  ? 'Tidak ada email sungguhan yang dikirim dalam demo ini.'
                  : 'Periksa folder spam jika email belum muncul. Hanya tautan terbaru yang berlaku.'}
              </p>
              {demo && (
                <button
                  className="button"
                  onClick={() => {
                    setDemoToken(sent.demoToken)
                    close()
                  }}
                >
                  Buka tautan simulasi
                </button>
              )}
              <div className="email-actions">
                <button className="link" onClick={() => setSent(null)}>
                  Ubah atau kirim ulang
                </button>
                <button className="button" onClick={close}>
                  Selesai
                </button>
              </div>
            </>
          ) : (
            <>
              <span className="email-caption">
                <CircleCheck size={19} />
                Masukan diterima
              </span>
              {setup ? (
                <>
                  <h2 id="email-title">Ingin menerima balasan lewat email?</h2>
                  <p>
                    Setelah alamat Anda terverifikasi, kami akan mengirimkan salinan masukan dan balasan
                    pengurus ke email Anda.
                  </p>
                  <form onSubmit={submit}>
                    <label>
                      Alamat email <span>(opsional)</span>
                      <input
                        type="email"
                        required
                        maxLength={254}
                        autoComplete="email"
                        placeholder="nama@contoh.com"
                        value={email}
                        disabled={busy}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          setError('')
                        }}
                      />
                    </label>
                    <p className="email-note">
                      <LockKeyhole size={16} />
                      {demo
                        ? 'Demo offline. Gunakan alamat contoh untuk mencoba verifikasi.'
                        : 'Alamat Anda hanya digunakan untuk verifikasi dan pengiriman balasan ini.'}
                    </p>
                    {error && <p role="alert">{error}</p>}
                    <div className="email-actions">
                      <button type="button" className="link" disabled={busy} onClick={close}>
                        Lewati
                      </button>
                      <button className="button" disabled={busy} type="submit">
                        <Mail size={17} />
                        {busy ? 'Mengirim…' : 'Kirim verifikasi'}
                      </button>
                    </div>
                  </form>
                  <p className="email-tip">
                    Anda juga bisa mengecek balasan dengan kode pribadi yang tersedia setelah jendela ini
                    ditutup.
                  </p>
                </>
              ) : (
                <>
                  <h2 id="email-title">Simpan kode pribadi Anda</h2>
                  <p>
                    Layanan email belum aktif. Gunakan kode pribadi yang muncul setelah jendela ini
                    ditutup untuk mengecek balasan pengurus.
                  </p>
                  <button className="button" onClick={close}>
                    Lihat kode pribadi
                  </button>
                </>
              )}
            </>
          )}
        </EmailDialog>
      )}
      {demoToken && <ConfirmDialog token={demoToken} close={() => setDemoToken('')} />}
    </>
  )
}

export function EmailVerification() {
  const [link, setLink] = useState(null)
  useEffect(() => {
    function receive() {
      const prefix = '#verifikasi-email='
      if (!location.hash.startsWith(prefix)) return
      const value = location.hash.slice(prefix.length)
      history.replaceState(history.state, '', location.pathname + location.search)
      setLink((previous) => ({ token: value || 'invalid', visit: (previous?.visit ?? 0) + 1 }))
    }
    receive()
    window.addEventListener('hashchange', receive)
    return () => window.removeEventListener('hashchange', receive)
  }, [])
  return link ? <ConfirmDialog key={link.visit} token={link.token} close={() => setLink(null)} /> : null
}

function ConfirmDialog({ token, close }) {
  const [verified, setVerified] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function verify() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await confirmEmail(token)
      setVerified(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <EmailDialog close={close} busy={busy}>
      <span className="email-caption">
        <MailCheck size={19} />
        {demo ? 'Simulasi offline' : 'Kritik dan Saran'}
      </span>
      {verified ? (
        <>
          <h2 id="email-title">Email berhasil diverifikasi</h2>
          <p role="status">
            {demo
              ? 'Simulasi verifikasi berhasil. Tidak ada email sungguhan yang dikirim.'
              : 'Balasan pengurus akan dikirim ke alamat yang sudah Anda konfirmasi. Anda juga bisa menggunakan kode pribadi di website.'}
          </p>
          <button className="button" onClick={close}>
            Selesai
          </button>
        </>
      ) : (
        <>
          <h2 id="email-title">Konfirmasi alamat email</h2>
          <p>
            Konfirmasi hanya jika Anda mengirim masukan dan ingin menerima balasan dari Vihara
            Samantabhadra.
          </p>
          {error && <p role="alert">{error}</p>}
          <div className="email-actions">
            <button className="link" disabled={busy} onClick={close}>
              Batal
            </button>
            <button className="button" disabled={busy} onClick={verify}>
              {busy ? 'Memverifikasi…' : 'Verifikasi email saya'}
            </button>
          </div>
        </>
      )}
    </EmailDialog>
  )
}