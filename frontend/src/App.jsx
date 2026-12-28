import { useEffect, useMemo, useState } from 'react'
import './App.css'

const PROGRAMS = [
  { value: 'pkh', label: 'Program Keluarga Harapan (PKH)' },
  { value: 'sembako', label: 'Program Sembako' },
  { value: 'atensi', label: 'ATENSI' },
]
const STATUSES = [
  ['baru', 'Baru dicatat'], ['verifikasi_data', 'Verifikasi data'], ['asesmen_3a', 'Asesmen 3A'],
  ['perlu_klarifikasi', 'Perlu klarifikasi'], ['direkomendasikan', 'Direkomendasikan'],
  ['tidak_direkomendasikan', 'Tidak direkomendasikan'], ['intervensi_berjalan', 'Intervensi berjalan'],
  ['pemantauan', 'Pemantauan'], ['graduasi_rujukan', 'Graduasi / rujukan'],
]
const AXES = [
  ['Ability', 'Kemampuan', 'Pelatihan keterampilan hidup, keterampilan usaha, atau kesiapan bekerja.'],
  ['Asset', 'Aset', 'Modal, alat usaha, bahan baku, atau sarana produktif.'],
  ['Access', 'Akses', 'Pendampingan, pasar, pembiayaan, atau akses kerja.'],
]
const EMPTY = {
  applicant_name: '', province: '', regency: '', program_source: '', years_enrolled: '',
  pathway: 'usaha', business_name: '', business_stage: '', ability: '', asset: '', access: '', staff_note: '',
}

export default function App() {
  const [page, setPage] = useState('ringkasan')
  const [form, setForm] = useState(EMPTY)
  const [cases, setCases] = useState([])
  const [apiState, setApiState] = useState('checking')
  const [saving, setSaving] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [updating, setUpdating] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  async function loadCases() {
    setRefreshing(true)
    try {
      const response = await fetch('/laravel-api/applications')
      if (!response.ok) throw new Error('API PPSE tidak merespons.')
      const body = await response.json()
      setCases(Array.isArray(body.data) ? body.data : [])
      setApiState('connected')
      setError('')
    } catch (e) {
      setApiState('offline')
      setError(e.message || 'API staging belum tersedia.')
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetch('/laravel-api/health')
      .then((response) => { if (!response.ok) throw new Error('offline'); return response.json() })
      .then(() => setApiState('connected'))
      .catch(() => setApiState('offline'))
  }, [])

  useEffect(() => {
    if (page === 'ringkasan' || page === 'pemantauan') loadCases()
  }, [page])

  const counts = useMemo(() => cases.reduce((result, item) => {
    result[item.status] = (result[item.status] || 0) + 1
    return result
  }, {}), [cases])

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const response = await fetch('/laravel-api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          applicant_name: form.applicant_name,
          province: form.province,
          regency: form.regency,
          program_source: form.program_source,
          years_enrolled: form.years_enrolled === '' ? null : Number(form.years_enrolled),
          pathway: form.pathway,
          payload: {
            business: { name: form.business_name, stage: form.business_stage },
            three_a: { ability: form.ability, asset: form.asset, access: form.access },
            staff_note: form.staff_note,
            prototype_notice: 'Asesmen awal; bukan keputusan kelayakan atau penetapan penerima.',
          },
        }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) {
        const firstError = body.errors ? Object.values(body.errors).flat()[0] : body.message
        throw new Error(firstError || 'Catatan belum dapat disimpan.')
      }
      setForm(EMPTY)
      setNotice('Catatan asesmen tersimpan di database staging lokal. Ini bukan pengajuan resmi atau keputusan program.')
      await loadCases()
      setPage('pemantauan')
    } catch (e) {
      setError(e.message || 'Tidak dapat menyimpan catatan.')
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(item, status) {
    setUpdating(item.id)
    setError('')
    setNotice('')
    try {
      const response = await fetch('/laravel-api/applications/' + item.id + '/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ status }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.message || 'Status belum dapat diperbarui.')
      setCases((current) => current.map((row) => row.id === item.id ? body.data : row))
      setNotice('Status internal staging diperbarui. Keputusan resmi tetap mengikuti proses dan kewenangan yang berlaku.')
    } catch (e) {
      setError(e.message || 'Tidak dapat memperbarui status.')
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setPage('ringkasan')} aria-label="Ringkasan PPSE">
          <span className="brand-mark">P</span><span><strong>PPSE</strong><small>Program Pemberdayaan Sosial Ekonomi</small></span>
        </button>
        <div className="topbar-meta"><span className={'connection ' + apiState}><i />{apiState === 'connected' ? 'Staging terhubung' : apiState === 'checking' ? 'Memeriksa layanan' : 'Staging offline'}</span><span className="prototype-pill">PROTOTIPE</span></div>
      </header>

      <nav className="main-nav">
        <button className={page === 'ringkasan' ? 'active' : ''} onClick={() => { setPage('ringkasan'); setError('') }}>Ringkasan</button>
        <button className={page === 'pencatatan' ? 'active' : ''} onClick={() => { setPage('pencatatan'); setError('') }}>Catat asesmen KPM</button>
        <button className={page === 'pemantauan' ? 'active' : ''} onClick={() => { setPage('pemantauan'); setError('') }}>Pemantauan kasus</button>
        <a href="https://kemensos.go.id/layanan-publik/ppse" target="_blank" rel="noreferrer">Informasi resmi PPSE ↗</a>
      </nav>

      <main className="main-content">
        <div className="prototype-notice"><span>i</span><p><strong>Prototipe internal, bukan aplikasi resmi Kemensos.</strong> Jangan masukkan NIK, data pribadi sensitif, atau dokumen asli. Sistem ini tidak terhubung ke DTSEN/SIKS-NG dan tidak menentukan kelayakan.</p></div>
        {error && <div className="alert error" role="alert">{error}</div>}
        {notice && <div className="alert success" role="status">{notice}</div>}

        {page === 'ringkasan' && <>
          <section className="hero">
            <div className="hero-copy"><span className="eyebrow">KEMENTERIAN SOSIAL · PPSE</span><h1>Penguatan kemampuan, aset, dan akses untuk kemandirian keluarga.</h1><p>Ruang kerja prototipe untuk mencatat asesmen awal Keluarga Penerima Manfaat pada jalur pengembangan usaha, akses kerja, atau pendekatan kelompok.</p><button className="primary-button" onClick={() => setPage('pencatatan')}>Catat asesmen KPM <span>→</span></button></div>
            <div className="hero-art" aria-hidden="true"><div className="hero-sun" /><div className="hero-tile tile-a"><span>3A</span><b>Kebutuhan keluarga</b></div><div className="hero-tile tile-b"><span>PPSE</span><b>Usaha · Kerja · Pendampingan</b></div><div className="hero-orbit" /></div>
          </section>
          <section className="section-block"><div className="section-title"><div><span className="eyebrow">KERANGKA PEMBERDAYAAN</span><h2>Penguatan 3A</h2></div><p>Catatan asesmen membantu pendamping melihat kebutuhan keluarga secara utuh.</p></div><div className="axis-grid">{AXES.map(([title, subtitle, description], index) => <article className="axis-card" key={title}><span className="axis-index">0{index + 1}</span><div><h3>{title}<small>{subtitle}</small></h3><p>{description}</p></div></article>)}</div></section>
          <section className="summary-grid">
            <article className="panel program-panel"><div className="panel-title"><div><span className="eyebrow">SASARAN PROGRAM</span><h2>KPM program perlindungan sosial</h2></div><span className="panel-symbol">◎</span></div><p>Informasi PPSE Kemensos menyebut KPM PKH, ATENSI, dan/atau Program Sembako. Catatan ini bukan verifikasi peserta atau penetapan penerima.</p><div className="program-tags"><span>PKH</span><span>ATENSI</span><span>Program Sembako</span></div><a className="text-link" href="https://kemensos.go.id/layanan-publik/ppse" target="_blank" rel="noreferrer">Baca informasi PPSE Kemensos ↗</a></article>
            <article className="panel counts-panel"><div className="panel-title"><div><span className="eyebrow">DATABASE STAGING</span><h2>Ringkasan pencatatan</h2></div><button className="icon-button" onClick={loadCases} disabled={refreshing} aria-label="Segarkan">{refreshing ? '…' : '↻'}</button></div><div className="count-total"><strong>{apiState === 'connected' ? cases.length : '—'}</strong><span>catatan staging tersimpan</span></div><div className="count-list"><div><span>Baru dicatat</span><b>{counts.baru || 0}</b></div><div><span>Asesmen 3A</span><b>{counts.asesmen_3a || 0}</b></div><div><span>Intervensi berjalan</span><b>{counts.intervensi_berjalan || 0}</b></div></div>{apiState !== 'connected' && <p className="muted-note">Jalankan Laravel staging untuk membaca catatan. Tidak ada metrik contoh.</p>}</article>
          </section>
          <section className="workflow"><div><span>01</span><b>Pencatatan</b><p>Rangkum kebutuhan 3A.</p></div><div><span>02</span><b>Verifikasi & asesmen</b><p>Pendamping memeriksa konteks melalui proses yang sesuai.</p></div><div><span>03</span><b>Rekomendasi</b><p>Hasil asesmen manusia mengikuti pedoman program.</p></div><div><span>04</span><b>Pendampingan & pantau</b><p>Catat perkembangan usaha, kerja, dan akses.</p></div></section>
        </>}

        {page === 'pencatatan' && <section className="form-page">
          <div className="page-heading"><div><span className="eyebrow">PENCATATAN INTERNAL</span><h1>Asesmen awal KPM PPSE</h1><p>Rangkum arah pemberdayaan. Pemeriksaan identitas dan kriteria dilakukan melalui proses resmi.</p></div><span className="draft-pill">STAGING · BELUM RESMI</span></div>
          <form onSubmit={submit}>
            <section className="panel form-panel"><div className="form-panel-heading"><span className="step-number">1</span><div><h2>Informasi dasar</h2><p>Jangan masukkan NIK atau nomor dokumen identitas ke prototipe ini.</p></div></div><div className="form-grid">
              <label className="field"><span>Nama untuk catatan asesmen</span><input name="applicant_name" value={form.applicant_name} onChange={change} maxLength="120" placeholder="Nama KPM" required /></label>
              <label className="field"><span>Program terkait</span><select name="program_source" value={form.program_source} onChange={change} required><option value="">Pilih program</option>{PROGRAMS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
              <label className="field"><span>Provinsi</span><input name="province" value={form.province} onChange={change} maxLength="100" placeholder="Nama provinsi" required /></label>
              <label className="field"><span>Kabupaten / kota</span><input name="regency" value={form.regency} onChange={change} maxLength="100" placeholder="Nama kabupaten atau kota" required /></label>
              <label className="field"><span>Perkiraan lama kepesertaan (tahun)</span><input name="years_enrolled" type="number" min="0" max="80" value={form.years_enrolled} onChange={change} placeholder="Opsional" /><small>Informasi untuk asesmen, bukan keputusan otomatis.</small></label>
              <label className="field"><span>Arah pemberdayaan yang dibahas</span><select name="pathway" value={form.pathway} onChange={change}><option value="usaha">Pengembangan usaha</option><option value="akses_kerja">Akses kerja</option><option value="kelompok">Pendekatan kelompok</option></select><small>Jalur akhir mengikuti asesmen dan proses program.</small></label>
            </div></section>
            <section className="panel form-panel"><div className="form-panel-heading"><span className="step-number">2</span><div><h2>Kebutuhan penguatan 3A</h2><p>Catat kebutuhan yang ditemukan saat percakapan asesmen.</p></div></div><div className="form-grid three-a-fields">{AXES.map(([title, subtitle, description]) => <label className="field" key={title}><span><b>{title}</b> · {subtitle}</span><textarea name={title.toLowerCase()} value={form[title.toLowerCase()]} onChange={change} maxLength="1000" rows="3" placeholder={description} /></label>)}</div></section>
            <section className="panel form-panel"><div className="form-panel-heading"><span className="step-number">3</span><div><h2>Gambaran kegiatan ekonomi</h2><p>Isi bila jalur usaha sedang dibahas. Tidak wajib untuk akses kerja.</p></div></div><div className="form-grid">
              <label className="field"><span>Nama usaha (jika ada)</span><input name="business_name" value={form.business_name} onChange={change} maxLength="120" placeholder="Opsional" /></label>
              <label className="field"><span>Tahap usaha / kesiapan kerja</span><select name="business_stage" value={form.business_stage} onChange={change}><option value="">Belum dicatat</option><option value="rencana">Masih berupa rencana</option><option value="merintis">Sedang merintis</option><option value="berjalan">Sudah berjalan</option><option value="akses_kerja">Mempersiapkan akses kerja</option></select></label>
              <label className="field wide-field"><span>Catatan pendamping</span><textarea name="staff_note" value={form.staff_note} onChange={change} maxLength="1500" rows="3" placeholder="Catat konteks singkat tanpa data identitas sensitif." /></label>
            </div></section>
            <div className="privacy-callout"><b>Privasi dan batas penggunaan</b><p>Catatan tersimpan di database staging lokal. Tidak dikirim ke DTSEN, SIKS-NG, atau sistem resmi Kemensos. Jangan gunakan data penerima manfaat nyata sebelum autentikasi, pembatasan akses, perlindungan data, dan persetujuan operasional diterapkan.</p></div>
            <div className="form-actions"><button className="secondary-button" type="button" onClick={() => { setForm(EMPTY); setError(''); setNotice('') }}>Kosongkan</button><button className="primary-button" type="submit" disabled={saving}>{saving ? 'Menyimpan…' : 'Simpan catatan staging'} <span>→</span></button></div>
          </form>
        </section>}

        {page === 'pemantauan' && <section className="case-page">
          <div className="page-heading"><div><span className="eyebrow">RUANG KERJA PENDAMPING</span><h1>Pemantauan catatan PPSE</h1><p>Catatan berasal dari database staging lokal, bukan data resmi penerima manfaat.</p></div><button className="secondary-button" onClick={loadCases} disabled={refreshing}>{refreshing ? 'Memuat…' : '↻ Segarkan'}</button></div>
          {apiState !== 'connected' ? <div className="empty-state"><span>⌁</span><h2>API staging belum terhubung</h2><p>Jalankan Laravel lokal untuk membaca catatan.</p><code>cd backend/laravel; php artisan serve --port=8001</code></div> : cases.length === 0 ? <div className="empty-state"><span>＋</span><h2>Belum ada catatan asesmen</h2><p>Mulai dari pencatatan KPM. Jangan masukkan identitas sensitif.</p><button className="primary-button" onClick={() => setPage('pencatatan')}>Catat asesmen KPM →</button></div> : <div className="case-list">{cases.map((item) => <article className="case-card" key={item.id}>
            <div className="case-top"><div><span className="case-code">{item.external_code}</span><h2>{item.applicant_name}</h2><p>{item.regency}, {item.province}</p></div><span className={'status-chip status-' + item.status}>{STATUSES.find(([value]) => value === item.status)?.[1] || item.status}</span></div>
            <div className="case-meta"><div><span>Program terkait</span><b>{PROGRAMS.find((program) => program.value === item.program_source)?.label || item.program_source}</b></div><div><span>Jalur</span><b>{item.pathway === 'akses_kerja' ? 'Akses kerja' : item.pathway === 'kelompok' ? 'Kelompok' : 'Usaha'}</b></div><div><span>Lama kepesertaan</span><b>{item.years_enrolled == null ? 'Belum dicatat' : item.years_enrolled + ' tahun'}</b></div></div>
            <div className="case-three-a">{AXES.map(([title, subtitle]) => <div key={title}><span>{title} · {subtitle}</span><p>{item.payload?.three_a?.[title.toLowerCase()] || 'Belum dicatat'}</p></div>)}</div>
            <label className="status-control"><span>Perbarui status catatan internal</span><select value={item.status} disabled={updating === item.id} onChange={(event) => updateStatus(item, event.target.value)}>{STATUSES.map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
            <p className="case-disclaimer">Status prototipe bukan penetapan penerima, persetujuan bantuan, atau keputusan kelayakan resmi.</p>
          </article>)}</div>}
        </section>}
      </main>
      <footer className="app-footer"><span>PPSE · Prototipe pencatatan asesmen sosial ekonomi</span><span>Data staging lokal · bukan layanan resmi Kemensos</span></footer>
    </div>
  )
}
