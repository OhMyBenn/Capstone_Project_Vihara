export function format(date, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  return new Date(date + 'T12:00:00').toLocaleDateString('id-ID', options)
}

export function monthKey(date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0')
}

export const sections = [
  ['beranda', 'Beranda'],
  ['profil', 'Profil Vihara'],
  ['kegiatan', 'Kegiatan'],
  ['dokumentasi', 'Dokumentasi'],
]
