import { useState } from 'react'
import './App.css'

const INITIAL_SLOTS = [
  { code: 'SURAT_PERMOHONAN', label: 'Surat Permohonan', required: true, files: [] },
  { code: 'KTP', label: 'KTP', required: true, files: [] },
  { code: 'KK', label: 'Kartu Keluarga (KK)', required: true, files: [] },
  { code: 'IZIN_USAHA', label: 'Izin Usaha', required: false, files: [] },
  { code: 'DOKUMEN_USAHA', label: 'Dokumen Usaha', required: false, files: [] },
  { code: 'PENDUKUNG', label: 'Dokumen Pendukung', required: false, files: [] },
]

function App() {
  const [workspaceMode, setWorkspaceMode] = useState('stakeholder')
  const [documentSlots, setDocumentSlots] = useState(INITIAL_SLOTS)
  const [submitted, setSubmitted] = useState(false)
  const [batchProcessing, setBatchProcessing] = useState(false)
  const [batchResults, setBatchResults] = useState([])
  const [batchFailures, setBatchFailures] = useState([])
  const [batchError, setBatchError] = useState('')
  const [formName, setFormName] = useState('')
  const [formData, setFormData] = useState({ nik: '', kk: '', address: '', businessAddress: '', requestedTotal: '' })
  const [authenticityChecks, setAuthenticityChecks] = useState({})
  const [authenticityLoading, setAuthenticityLoading] = useState('')

  function updateSlotFiles(code, selectedFiles) {
    setDocumentSlots((current) => current.map((slot) => (
      slot.code === code ? { ...slot, files: Array.from(selectedFiles || []) } : slot
    )))
  }

  async function submitStakeholder() {
    setBatchError('')
    setBatchFailures([])
    setBatchProcessing(true)
    setSubmitted(true)

    const results = []
    const failures = []
    for (const slot of documentSlots) {
      for (const file of slot.files) {
        const upload = new FormData()
        upload.append('document', file)
        upload.append('form_name', formName)
        upload.append('document_type', slot.label)
        upload.append('expected_slot', slot.code.toLowerCase())
        try {
        const response = await fetch('/ml-api/analyze/document-slot', { method: 'POST', body: upload })
          if (!response.ok) {
            const detail = await response.text()
            failures.push({ slotCode: slot.code, slotLabel: slot.label, fileName: file.name, status: response.status, detail })
            continue
          }
          results.push({ slotCode: slot.code, slotLabel: slot.label, fileName: file.name, ...(await response.json()) })
        } catch (error) {
          failures.push({ slotCode: slot.code, slotLabel: slot.label, fileName: file.name, status: 'NETWORK', detail: error.message })
        }
      }
    }
    setBatchResults(results)
    setBatchError(failures.map((failure) => `${failure.fileName}: ${failure.status}`).join('; '))
    setBatchFailures(failures)
    setWorkspaceMode('verification')
    setBatchProcessing(false)
  }

  const uploadedCount = documentSlots.reduce((total, slot) => total + slot.files.length, 0)

  function checkDocumentAuthenticity(result) {
    const key = `${result.slotCode}-${result.fileName}`
    setAuthenticityLoading(key)

    let status = 'tidak_yakin'
    let source = 'Model belum dapat menyimpulkan kesesuaian slot.'
    if (result.slot_match === 'sesuai') {
      status = 'sesuai_slot'
      source = `Isi dokumen diprediksi sebagai ${result.predicted_slot} dan cocok dengan slot upload ${result.expected_slot}.`
    } else if (result.slot_match === 'tidak_sesuai') {
      status = 'tidak_sesuai_slot'
      source = `Isi dokumen diprediksi sebagai ${result.predicted_slot}, bukan slot upload ${result.expected_slot}.`
    } else if (result.slot_match === 'tidak_yakin') {
      source = `Prediksi ${result.predicted_slot || 'tidak tersedia'} memiliki confidence rendah atau tidak cukup untuk ACC.`
    } else if (result.slot_match === 'model_belum_tersedia') {
      source = 'Model klasifikasi slot belum tersedia.'
    }

    setAuthenticityChecks((current) => ({
      ...current,
      [key]: {
        status,
        source,
        checkedAt: new Date().toLocaleString('id-ID'),
      },
    }))
    setAuthenticityLoading('')
  }

  function documentAssessment(result) {
    if (!result) return { label: 'Belum dianalisis', tone: 'pending' }
    if (result.slot_match === 'sesuai') return { label: 'Jenis slot ML indikatif sesuai', tone: 'pass' }
    if (result.slot_match === 'tidak_sesuai') return { label: 'Jenis isi dokumen tidak sesuai slot', tone: 'warning' }
    if (result.slot_match === 'tidak_yakin') return { label: 'Jenis dokumen tidak yakin', tone: 'pending' }
    if (result.slot_match === 'model_belum_tersedia') return { label: 'Model ML belum tersedia', tone: 'pending' }
    if (result.ocr_status === 'Gagal' || result.ocr_status === 'Tidak ada teks terbaca') {
      return { label: 'OCR perlu pemeriksaan', tone: 'warning' }
    }
    if (result.document_name_found === true) {
      return { label: 'Nama & dokumen indikatif sesuai', tone: 'pass' }
    }
    if (result.document_name_found === false) {
      return { label: 'Ada ketidaksesuaian nama', tone: 'warning' }
    }
    return { label: 'Tidak dapat dinilai otomatis', tone: 'pending' }
  }

  function resultFindings(result) {
    const findings = []
    if (result.predicted_slot) {
      findings.push(`Model memprediksi jenis: ${result.predicted_slot}; confidence ${(result.confidence * 100 || 0).toFixed(1)}%.`)
    }
    if (result.slot_match === 'tidak_sesuai') {
      findings.push(`Slot tujuan ${result.expected_slot} tidak sesuai prediksi ${result.predicted_slot}.`)
    }
    if (result.slot_match === 'tidak_yakin') {
      findings.push('Confidence model belum cukup untuk menyimpulkan kesesuaian slot.')
    }
    if (result.ocr_status === 'Gagal' || result.ocr_status === 'Tidak ada teks terbaca') {
      findings.push('Teks OCR tidak terbaca atau proses OCR gagal.')
    }
    if (result.document_name_found === false) {
      findings.push(`Nama pada form "${formName}" tidak cocok dengan kandidat nama OCR "${result.extracted_name || 'tidak diekstrak'}".`)
    }
    if (result.document_name_found === true) {
      findings.push(`Nama pada form memiliki kecocokan indikatif dengan kandidat OCR "${result.extracted_name}".`)
    }
    if (result.indicators?.some((item) => item.code === 'DOCUMENT_LOW_RESOLUTION')) {
      findings.push('Kualitas/resolusi gambar perlu diperiksa.')
    }
    if (!findings.length) findings.push('Belum ada temuan otomatis yang cukup kuat; pemeriksaan staf tetap diperlukan.')
    return findings
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand"><div className="brand-mark">S</div><div><strong>SIKSMA WEB</strong><small>PPSE Prototype</small></div></div>
        <div className="top-context">Pengajuan & Verifikasi PPSE</div>
      </header>

      <nav className="mode-switch">
        <button className={workspaceMode === 'stakeholder' ? 'active' : ''} onClick={() => setWorkspaceMode('stakeholder')}>Pemohon / Stakeholder</button>
        <button className={workspaceMode === 'verification' ? 'active' : ''} onClick={() => setWorkspaceMode('verification')}>Verifikasi / Staf</button>
      </nav>

      <aside className="sidebar">
        <div className="nav-label">Menu Utama</div>
        <button className="nav-item active"><span>▥</span>{workspaceMode === 'stakeholder' ? 'Pengajuan PPSE' : 'Verifikasi PPSE'}</button>
        <div className="prototype-note"><strong>PROTOTYPE</strong><span>FE terpisah pengguna/staf</span></div>
      </aside>

      <main className="main-content role-content">
        {workspaceMode === 'stakeholder' ? (
          <section>
            <div className="breadcrumb">Pengguna / <strong>Pengajuan PPSE</strong></div>
            <div className="page-heading">
              <div><h1>Pengisian Data & Unggah Dokumen</h1><p>Isi data sekali, lalu unggah dokumen pada slot yang sesuai</p></div>
              {submitted && <span className="submitted-badge">Pengajuan dikirim (demo)</span>}
            </div>

            <div className="stakeholder-grid">
              <section className="panel stakeholder-form">
                <div className="panel-heading"><div><h2>Data Permohonan</h2><p>Data yang akan dicocokkan dengan dokumen</p></div></div>
                <div className="stakeholder-fields">
                  <div className="field"><label>Nama pemohon</label><input value={formName} onChange={(event) => setFormName(event.target.value)} /></div>
                  <div className="field"><label>NIK</label><input value={formData.nik} onChange={(event) => setFormData({ ...formData, nik: event.target.value })} /></div>
                  <div className="field"><label>Nomor KK</label><input value={formData.kk} onChange={(event) => setFormData({ ...formData, kk: event.target.value })} /></div>
                  <div className="field wide-field"><label>Alamat rumah</label><input value={formData.address} onChange={(event) => setFormData({ ...formData, address: event.target.value })} /></div>
                  <div className="field wide-field"><label>Alamat usaha</label><input value={formData.businessAddress} onChange={(event) => setFormData({ ...formData, businessAddress: event.target.value })} /></div>
                  <div className="field wide-field"><label>Nominal permohonan</label><input type="number" value={formData.requestedTotal} onChange={(event) => setFormData({ ...formData, requestedTotal: event.target.value })} /></div>
                </div>
              </section>

              <section className="panel document-slots">
                <div className="panel-heading"><div><h2>Unggah Dokumen</h2><p>Setiap jenis dokumen memiliki slot tersendiri</p></div></div>
                <div className="slot-list">
                  {documentSlots.map((slot) => (
                    <div className="document-slot" key={slot.code}>
                      <div className="slot-heading">
                        <strong>{slot.label}</strong>
                        <span className={slot.required ? 'required' : 'optional'}>{slot.required ? 'Wajib' : 'Opsional'}</span>
                      </div>
                      <label className="slot-upload">
                        <input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={(event) => updateSlotFiles(slot.code, event.target.files)} />
                        <span>⇧ Pilih file</span>
                      </label>
                      {slot.files.map((file, index) => (
                        <div className="slot-file" key={`${file.name}-${index}`}><span>{file.name}</span><small>{slot.label}</small></div>
                      ))}
                    </div>
                  ))}
                </div>
              </section>
            </div>
            <div className="submit-bar">
              <span>{batchError || 'Pastikan data dan dokumen telah sesuai sebelum dikirim.'}</span>
              <button onClick={submitStakeholder} disabled={batchProcessing}>{batchProcessing ? 'Menganalisis batch...' : 'Kirim & Analisis Pengajuan'}</button>
            </div>
          </section>
        ) : (
          <section>
            <div className="breadcrumb">Staf / <strong>Verifikasi Permohonan</strong></div>
            <div className="page-heading">
              <div><h1>Hasil Verifikasi Batch</h1><p>Ringkasan pemeriksaan data dan semua slot dokumen</p></div>
              <span className="live-badge">PROTOTYPE</span>
            </div>
            <div className="verification-layout">
              <section className="panel verification-summary">
                <div className="panel-heading"><div><h2>Ringkasan Permohonan</h2><p>Status: {submitted ? 'Dikirim dari stakeholder (demo)' : 'Belum dikirim'}</p></div></div>
                <div className="verification-cards">
                  <div><span>Pemohon</span><strong>{formName || 'Belum diisi'}</strong></div>
                  <div><span>Dokumen diunggah</span><strong>{uploadedCount}</strong></div>
                  <div><span>Keaslian resmi</span><strong>{batchResults.length ? 'Tidak dapat diuji dari OCR/citra' : 'Belum dianalisis'}</strong></div>
                </div>
                <div className="verification-message">
                  {batchProcessing ? 'Menganalisis seluruh slot dokumen...' : batchError ? `Sebagian proses gagal: ${batchError}` : batchResults.length ? 'Analisis batch OCR/rule tersedia. Keaslian resmi tetap memerlukan kanal/sumber resmi.' : 'Belum ada hasil batch.'}
                </div>
                {batchResults.length > 0 && (
                  <div className="batch-findings visual-findings">
                    <h3>Laporan Visual Analisis Dokumen</h3>
                    {(!formName || !formData.nik || !formData.kk) && (
                      <div className="finding warning"><strong>Data form belum lengkap</strong><span>Nama, NIK, atau KK masih kosong.</span></div>
                    )}
                    {documentSlots.filter((slot) => slot.required && slot.files.length === 0).map((slot) => (
                      <div className="finding warning" key={slot.code}>
                        <strong>{slot.label} wajib belum diunggah</strong>
                        <span>Slot ini tidak memiliki file pada pengajuan; pemeriksaan kelengkapan tidak dapat dianggap lulus.</span>
                      </div>
                    ))}
                    {formData.nik && (!/^\d{16}$/.test(formData.nik)) && (
                      <div className="finding warning"><strong>Format NIK perlu diperiksa</strong><span>NIK seharusnya 16 digit angka pada prototipe ini.</span></div>
                    )}
                    {formData.kk && (!/^\d{16}$/.test(formData.kk)) && (
                      <div className="finding warning"><strong>Format KK perlu diperiksa</strong><span>Nomor KK seharusnya 16 digit angka pada prototipe ini.</span></div>
                    )}
                    {batchResults.map((result) => {
                      const assessment = documentAssessment(result)
                      return (
                        <article className={`document-analysis-card ${assessment.tone}`} key={`${result.slotCode}-${result.fileName}`}>
                          <div className="document-card-head">
                            <div>
                              <span className="document-slot-name">{result.slotLabel}</span>
                              <strong>{result.fileName}</strong>
                            </div>
                            <span className={`assessment-badge ${assessment.tone}`}>{assessment.label}</span>
                          </div>
                          <div className="document-metrics">
                            <div><span>Status OCR</span><strong>{result.ocr_status || 'Tidak diketahui'}</strong></div>
                            <div><span>Prediksi slot ML</span><strong>{result.predicted_slot || 'Tidak tersedia'}</strong></div>
                            <div><span>Confidence</span><strong>{result.confidence != null ? `${(result.confidence * 100).toFixed(1)}%` : '-'}</strong></div>
                            <div><span>Teks terbaca</span><strong>{result.ocr_text_length ?? 0} karakter</strong></div>
                          </div>
                          <div className="document-findings">
                            <strong>Bagian yang perlu diperiksa</strong>
                            {resultFindings(result).map((finding) => <div key={finding}>• {finding}</div>)}
                          </div>
                          {result.ocr_text_excerpt && (
                            <details>
                              <summary>Bukti teks OCR</summary>
                              <pre>{result.ocr_text_excerpt}</pre>
                            </details>
                          )}
                              <div className="authenticity-action">
                                {(() => {
                                  const key = `${result.slotCode}-${result.fileName}`
                                  const check = authenticityChecks[key]
                                  return (
                                    <>
                                      <button type="button" onClick={() => checkDocumentAuthenticity(result)} disabled={authenticityLoading === key}>
                                        {authenticityLoading === key ? 'Memeriksa kesesuaian...' : 'Cek Kesesuaian Slot'}
                                      </button>
                                      {check && (
                                        <div className="authenticity-result">
                                          <strong>
                                            Hasil kesesuaian: {
                                              check.status === 'sesuai_slot' ? 'Sesuai slot'
                                              : check.status === 'tidak_sesuai_slot' ? 'Tidak sesuai slot'
                                              : 'Tidak dapat dipastikan'
                                            }
                                          </strong>
                                          <span>{check.source}</span>
                                          <small>Diperiksa: {check.checkedAt}</small>
                                        </div>
                                      )}
                                      {!check && (
                                        <div className="authenticity-result neutral">
                                          <strong>Belum diperiksa kesesuaian slot</strong>
                                          <span>Tekan tombol untuk ACC berdasarkan prediksi model, OCR, dan slot upload.</span>
                                        </div>
                                      )}
                                    </>
                                  )
                                })()}
                              </div>
                        </article>
                      )
                    })}
                    {batchFailures.map((failure, index) => (
                      <div className="finding warning" key={`${failure.fileName}-${index}`}>
                        <strong>{failure.slotLabel}: {failure.fileName} — tidak dapat diproses</strong>
                        <span>HTTP/status: {failure.status}. Kegiatan dihentikan hanya untuk file ini; file lain tetap diperiksa.</span>
                      </div>
                    ))}
                  </div>
                )}
                {batchResults.length === 0 && batchFailures.length > 0 && (
                  <div className="batch-findings">
                    <h3>Gagal diproses</h3>
                    {batchFailures.map((failure, index) => (
                      <div className="finding warning" key={`${failure.fileName}-${index}`}>
                        <strong>{failure.slotLabel}: {failure.fileName}</strong>
                        <span>Status {failure.status}. File lain tetap dicoba satu per satu.</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
              <section className="panel verification-slots">
                <div className="panel-heading"><div><h2>Status per Jenis Dokumen</h2><p>Menunggu pipeline batch setelah submit</p></div></div>
                {documentSlots.map((slot) => (
                  <div className="verification-slot" key={slot.code}>
                    <div><strong>{slot.label}</strong><span>{slot.required ? 'Wajib' : 'Opsional'}</span></div>
                    <p>{slot.files.length ? `${batchResults.filter((result) => result.slotCode === slot.code).length} berhasil • ${batchFailures.filter((failure) => failure.slotCode === slot.code).length} gagal dari ${slot.files.length} file` : 'Belum ada file'}</p>
                  </div>
                ))}
              </section>
            </div>
            <section className="panel staff-decision">
              <div className="panel-heading"><div><h2>Keputusan Staf</h2><p>Keputusan akhir tetap pada pengguna staf</p></div></div>
              <div className="staff-actions"><button className="staff-confirm">Konfirmasi Tepat</button><button className="staff-request">Minta Klarifikasi</button></div>
            </section>
          </section>
        )}
        <div className="stakeholder-prototype-note">Area stakeholder dan verifikasi staf dipisahkan pada FE. Penyimpanan, autentikasi, OCR batch, dan ML belum terhubung.</div>
      </main>
    </div>
  )
}

export default App
