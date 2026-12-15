const fields = {
  profile: [
    ['name', 'Nama vihara'],
    ['subtitle', 'Teks sambutan', 'textarea'],
    ['intro', 'Profil singkat', 'textarea'],
    ['history', 'Sejarah', 'textarea'],
    ['established', 'Tahun atau tanggal pendirian'],
    ['address', 'Alamat'],
    ['drive_folder', 'Folder utama Google Drive'],
  ],
  events: [
    ['title', 'Nama kegiatan'],
    ['date', 'Tanggal', 'date'],
    ['time', 'Waktu dan zona waktu'],
    ['observance', 'Kapan dirayakan'],
    ['meaning', 'Makna perayaan', 'textarea'],
    ['preparations', 'Persiapan, satu langkah per baris', 'textarea'],
    ['activities', 'Kegiatan saat perayaan', 'textarea'],
  ],
  albums: [
    ['title', 'Nama album'],
    ['date', 'Tanggal kegiatan', 'date'],
    ['description', 'Deskripsi', 'textarea'],
    ['drive_folder', 'Folder Google Drive album'],
  ],
}
const imageOptions = ['imlek', 'pelita', 'waisak', 'asadha', 'kathina', 'teratai']

export function prepare(item) {
  const result = { ...item }
  if (typeof item.preparations === 'string')
    result.preparations = item.preparations
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  if (item.drive_folder) {
    const match = item.drive_folder.match(
      /^https:\/\/drive\.google\.com\/(?:drive\/(?:u\/\d+\/)?)?folders\/([\w-]+)/,
    )
    if (match) result.drive_folder = match[1]
  }
  return result
}

export function Fields({ tab, item, change, section }) {
  const controls = fields[tab].filter(([key]) =>
    section === 'home' ? key === 'subtitle' : section === 'profile' ? key !== 'subtitle' : true,
  )
  if (tab !== 'profile') controls.push(['image', 'Gambar sampul'])
  return (
    <div className="fields">
      {controls.map(([key, label, type = 'text']) => {
        const Control = type === 'textarea' ? 'textarea' : 'input'
        const value = Array.isArray(item[key]) ? item[key].join('\n') : (item[key] ?? '')
        return (
          <label key={key}>
            {key === 'date' && item.uposatha ? 'Mulai pengulangan' : label}
            <Control
              type={type === 'textarea' ? undefined : type}
              value={value}
              name={key}
              required={!['time', 'established', 'address', 'history', 'drive_folder'].includes(key)}
              maxLength={
                type === 'textarea' && key !== 'subtitle' ? undefined : key === 'image' ? 2048 : 255
              }
              list={key === 'image' ? 'covers' : undefined}
              placeholder={
                key === 'drive_folder'
                  ? 'Tautan atau ID folder publik'
                  : key === 'image'
                    ? 'Alamat HTTPS atau /images/nama.webp'
                    : ''
              }
              onChange={(e) => change(key, e.target.value)}
            />
          </label>
        )
      })}
      {tab !== 'profile' && (
        <datalist id="covers">
          {imageOptions.map((name) => (
            <option key={name} value={'/images/' + name + '.webp'} />
          ))}
        </datalist>
      )}
      {tab === 'events' && (
        <label className="checkbox">
          <input
            type="checkbox"
            checked={item.uposatha}
            onChange={(e) => change('uposatha', e.target.checked)}
          />
          Ulangi pada Cue It dan Cap Go (Uposatha)
        </label>
      )}
      {tab !== 'profile' && (
        <label className="checkbox">
          <input
            type="checkbox"
            checked={item.sample}
            onChange={(e) => change('sample', e.target.checked)}
          />
          Tandai sebagai {tab === 'albums' ? 'ilustrasi' : 'tanggal acuan'}
        </label>
      )}
    </div>
  )
}

export function newItem(tab) {
  const row = {
    slug:
      tab +
      '-' +
      Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
        b.toString(16).padStart(2, '0'),
      ).join(''),
    date: '',
    title: '',
    sample: true,
    image: '/images/teratai.webp',
  }
  if (tab === 'events')
    Object.assign(row, {
      uposatha: false,
      time: null,
      observance: '',
      meaning: '',
      activities: '',
      preparations: [],
    })
  else Object.assign(row, { description: '', drive_folder: null })
  return row
}
