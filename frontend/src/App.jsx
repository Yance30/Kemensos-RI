import { useMemo, useState } from 'react'
import './App.css'

const DOCUMENTS = [
  { id: 'surat_permohonan', label: 'Surat Permohonan', required: true },
  { id: 'ktp', label: 'KTP', required: true },
  { id: 'kartu_keluarga', label: 'Kartu Keluarga (KK)', required: true },
  { id: 'izin_usaha', label: 'Izin Usaha', required: false },
  { id: 'dokumen_usaha', label: 'Dokumen Usaha', required: false },
  { id: 'dokumen_pendukung', label: 'Dokumen Pendukung', required: false },
]

const EMPTY_FORM = {
  name: '',
  nik: '',
  familyNumber: '',
  homeAddress: '',
  businessAddress: '',
  amount: '',
}

export default function App() {
  const [screen, setScreen] = useState('applicant')
  const [form, setForm] = useState(EMPTY_FORM)
  const [files, setFiles] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [decision, setDecision] = useState('')
  const [message, setMessage] = useState('')

  const uploadedCount = useMemo(
    () => Object.values(files).filter(Boolean).length,
    [files],
  )

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function selectFile(id, file) {
    setFiles((current) => ({ ...current, [id]: file || null }))
  }

  function submitDemo(event) {
    event.preventDefault()
    setSubmitted(true)
    setDecision('')
    setMessage('Data demo tersiap untuk pemeriksaan staf. Tidak ada data atau dokumen yang dikirim ke server.')
    setScreen('staff')
  }

  function setStaffDecision(value) {
    setDecision(value)
    setMessage(value === 'confirmed'
      ? 'Simulasi verifikasi selesai. Keputusan ini hanya tersimpan di tampilan browser.'
      : 'Permintaan klarifikasi simulasi ditandai. Tidak ada notifikasi yang dikirim.')
  }

  function resetDemo() {
    setForm(EMPTY_FORM)
    setFiles({})
    setSubmitted(false)
    setDecision('')
    setMessage('')
    setScreen('applicant')
  }

  return (
    <div className="workspace">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-emblem">S</span>
          <span className="brand-copy"><strong>SIKSMA WEB</strong><small>PPSE Prototype</small></span>
        </div>
        <div className="menu-caption">MENU UTAMA</div>
        <button className={'side-link ' + (screen === 'applicant' ? 'selected' : '')} onClick={() => setScreen('applicant')}>
          <span className="side-icon">▥</span> Pengajuan PPSE
        </button>
        <div className="menu-caption prototype-caption">PROTOTYPE</div>
        <div className="prototype-note">FE terpisah pengguna/staf</div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div>Pengajuan &amp; Verifikasi PPSE</div>
          <span className="topbar-tag">DEMO LOKAL</span>
        </header>
        <nav className="role-tabs" aria-label="Mode tampilan">
          <button className={screen === 'applicant' ? 'active' : ''} onClick={() => { setScreen('applicant'); setMessage('') }}>Pemohon / Stakeholder</button>
          <button className={screen === 'staff' ? 'active' : ''} onClick={() => { setScreen('staff'); setMessage('') }}>Verifikasi / Staf</button>
        </nav>

        <main className="content">
          <div className="breadcrumb">{screen === 'applicant' ? <>Pengguna / <b>Pengajuan PPSE</b></> : <>Staf / <b>Verifikasi Permohonan</b></>}</div>

          {message && <div className={'notice ' + (decision === 'clarification' ? 'notice-warn' : '')} role="status">{message}</div>}

          {screen === 'applicant' ? (
            <ApplicantScreen
              form={form}
              files={files}
              updateForm={updateForm}
              selectFile={selectFile}
              onSubmit={submitDemo}
              uploadedCount={uploadedCount}
            />
          ) : (
            <StaffScreen
              form={form}
              files={files}
              submitted={submitted}
              uploadedCount={uploadedCount}
              decision={decision}
              onDecision={setStaffDecision}
              onReset={resetDemo}
            />
          )}
        </main>
        <footer className="footer-note">Area stakeholder dan verifikasi staf dipisahkan pada FE. Penyimpanan, autentikasi, OCR batch, dan ML belum terhubung.</footer>
      </div>
    </div>
  )
}

function ApplicantScreen({ form, files, updateForm, selectFile, onSubmit, uploadedCount }) {
  return (
    <>
      <div className="page-heading">
        <div><span className="heading-kicker">PORTAL PEMBERDAYAAN SOSIAL EKONOMI</span><h1>Pengisian Data &amp; Unggah Dokumen</h1><p>Lengkapi informasi permohonan dan dokumen pendukung dalam satu alur.</p></div>
        <span className="page-status-pill"><i /> Draf permohonan</span>
      </div>
      <div className="demo-warning"><span className="warning-icon">!</span><span><b>Mode demonstrasi.</b> Gunakan data dan file simulasi saja. Jangan masukkan NIK atau dokumen pribadi asli.</span></div>
      <div className="flow-steps" aria-label="Tahapan pengajuan"><div className="current"><span>01</span><b>Data pemohon</b></div><i /><div><span>02</span><b>Dokumen pendukung</b></div><i /><div><span>03</span><b>Verifikasi staf</b></div></div>
      <form onSubmit={onSubmit}>
        <div className="applicant-grid">
          <section className="panel data-panel">
            <PanelHeading title="Data Permohonan" subtitle="Data yang akan dicocokkan dengan dokumen" />
            <div className="form-fields">
              <div className="field-pair">
                <TextField label="Nama pemohon" name="name" value={form.name} onChange={updateForm} required />
                <TextField label="NIK (simulasi saja)" name="nik" value={form.nik} onChange={updateForm} inputMode="numeric" maxLength="16" required />
              </div>
              <TextField label="Nomor KK (simulasi saja)" name="familyNumber" value={form.familyNumber} onChange={updateForm} inputMode="numeric" maxLength="16" required />
              <TextField label="Alamat rumah" name="homeAddress" value={form.homeAddress} onChange={updateForm} required />
              <TextField label="Alamat usaha" name="businessAddress" value={form.businessAddress} onChange={updateForm} />
              <TextField label="Nominal permohonan (Rp)" name="amount" value={form.amount} onChange={updateForm} inputMode="numeric" required />
            </div>
          </section>
          <section className="panel upload-panel">
            <PanelHeading title="Unggah Dokumen" subtitle="Setiap jenis dokumen memiliki slot tersendiri" />
            <div className="upload-grid">
              {DOCUMENTS.map((doc) => (
                <FileSlot key={doc.id} doc={doc} file={files[doc.id]} onChange={(file) => selectFile(doc.id, file)} />
              ))}
            </div>
          </section>
        </div>
        <div className="submit-bar">
          <span>{uploadedCount} dokumen dipilih · file hanya ditahan sementara di browser</span>
          <button className="primary-button" type="submit">Kirim &amp; Analisis Pengajuan <span>→</span></button>
        </div>
      </form>
    </>
  )
}

function StaffScreen({ form, files, submitted, uploadedCount, decision, onDecision, onReset }) {
  return (
    <>
      <div className="page-heading staff-heading">
        <div><span className="heading-kicker">RUANG KERJA PETUGAS</span><h1>Hasil Verifikasi Batch</h1><p>Ringkasan pemeriksaan data dan semua slot dokumen</p></div>
        <span className="prototype-badge">PROTOTYPE</span>
      </div>
      <div className="staff-grid">
        <section className="panel summary-panel">
          <PanelHeading title="Ringkasan Permohonan" subtitle={'Status: ' + (decision === 'confirmed' ? 'Dikonfirmasi (simulasi)' : decision === 'clarification' ? 'Perlu klarifikasi (simulasi)' : submitted ? 'Menunggu verifikasi staf' : 'Belum dikirim')} />
          <div className="summary-stats">
            <div><small>Pemohon</small><b>{submitted ? (form.name || 'Data simulasi') : 'Belum diisi'}</b></div>
            <div><small>Dokumen diunggah</small><b>{submitted ? uploadedCount : 0}</b></div>
            <div><small>Keluaran ML</small><b>Belum dianalisis</b></div>
          </div>
          <div className="result-callout">{decision === 'confirmed' ? 'Konfirmasi staf simulasi tersimpan di browser.' : decision === 'clarification' ? 'Catatan ini ditandai untuk klarifikasi simulasi.' : submitted ? 'Demo siap diperiksa. OCR dan ML belum terhubung.' : 'Belum ada hasil batch.'}</div>
          {submitted && <div className="summary-details"><span>Alamat</span><b>{form.homeAddress || '—'}</b><span>Nominal</span><b>{form.amount ? 'Rp ' + form.amount : '—'}</b></div>}
          {submitted && <button className="text-button" type="button" onClick={onReset}>Mulai demo baru</button>}
        </section>
        <section className="panel status-panel">
          <PanelHeading title="Status per Jenis Dokumen" subtitle="Menunggu pipeline batch setelah submit" />
          <div className="document-status-list">
            {DOCUMENTS.map((doc) => {
              const file = files[doc.id]
              return <div className="document-status-row" key={doc.id}><div><b>{doc.label}</b><small>{doc.required ? 'Wajib' : 'Opsional'}</small></div><span className={file ? 'file-present' : ''}>{file ? file.name : 'Belum ada file'}</span></div>
            })}
          </div>
        </section>
      </div>
      <section className="panel decision-panel">
        <PanelHeading title="Keputusan Staf" subtitle="Keputusan akhir tetap pada pengguna staf" />
        <div className="decision-buttons">
          <button className="confirm-button" type="button" onClick={() => onDecision('confirmed')} disabled={!submitted}>Konfirmasi Tepat</button>
          <button className="clarify-button" type="button" onClick={() => onDecision('clarification')} disabled={!submitted}>Minta Klarifikasi</button>
        </div>
        <p className="decision-footnote">Tombol hanya mengubah status demo pada browser. Tidak mengirim keputusan resmi.</p>
      </section>
    </>
  )
}

function PanelHeading({ title, subtitle }) {
  return <div className="panel-heading"><div><h2>{title}</h2><p>{subtitle}</p></div></div>
}

function TextField({ label, name, value, onChange, required = false, inputMode, maxLength }) {
  return <label className="field"><span>{label}</span><input name={name} value={value} onChange={onChange} required={required} inputMode={inputMode} maxLength={maxLength} /></label>
}

function FileSlot({ doc, file, onChange }) {
  const inputId = 'file-' + doc.id
  return (
    <div className="file-slot">
      <div className="file-slot-heading"><label htmlFor={inputId}>{doc.label}</label><span className={doc.required ? 'required-tag' : 'optional-tag'}>{doc.required ? 'Wajib' : 'Opsional'}</span></div>
      <label className={'drop-zone ' + (file ? 'has-file' : '')} htmlFor={inputId}>
        <span className="upload-icon">↥</span>
        <span>{file ? file.name : 'Pilih file'}</span>
      </label>
      <input id={inputId} className="visually-hidden" type="file" accept=".pdf,.jpg,.jpeg,.png" required={doc.required} onChange={(event) => onChange(event.target.files?.[0] || null)} />
    </div>
  )
}
