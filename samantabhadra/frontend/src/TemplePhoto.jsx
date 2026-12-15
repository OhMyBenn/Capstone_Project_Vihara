import { useEffect, useState } from 'react'

const api = import.meta.env.VITE_API_URL || '/api'

export function templePhotoUrl(version) {
  return version ? api + '/vihara/photo?v=' + version : null
}

export default function TemplePhoto({ token, onUploaded, onBusy }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  function choose(e) {
    const photo = e.target.files[0]
    if (!photo) return
    setMessage('')
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) || photo.size > 2 * 1024 ** 2) {
      setMessage('Gunakan foto JPG, PNG, atau WebP berukuran maksimal 2 MB.')
      setFile(null)
      setPreview(null)
      e.target.value = ''
      return
    }
    setFile(photo)
  }

  async function upload() {
    const form = new FormData()
    form.append('photo', file)
    setBusy(true)
    onBusy?.(true)
    setMessage('')
    try {
      const response = await fetch(api + '/manage/photo', {
        method: 'POST',
        body: form,
        headers: { Accept: 'application/json', Authorization: 'Bearer ' + token.trim() },
      })
      if (!response.ok) throw new Error()
      const result = await response.json()
      setFile(null)
      setPreview(templePhotoUrl(result.photo))
      setMessage('Foto tersimpan di beranda dan profil.')
      onUploaded?.(result.photo)
    } catch {
      setMessage('Foto belum tersimpan. Periksa format, ukuran, dan koneksi lalu coba lagi.')
    } finally {
      setBusy(false)
      onBusy?.(false)
    }
  }

  return (
    <div className="photo-upload">
      <label>
        Foto vihara
        <input
          type="file"
          key={preview && !file ? preview : 'pick'}
          accept="image/jpeg,image/png,image/webp"
          onChange={choose}
          disabled={busy}
        />
      </label>
      <p>
        JPG, PNG, atau WebP hingga 2 MB. Foto akan terlihat oleh semua pengunjung di beranda dan profil.
      </p>
      {preview && <img src={preview} alt="Pratinjau foto vihara" />}
      {file && (
        <button className="button" disabled={busy} onClick={upload}>
          {busy ? 'Mengunggah…' : 'Pasang foto'}
        </button>
      )}
      <p role="status">{message}</p>
    </div>
  )
}
