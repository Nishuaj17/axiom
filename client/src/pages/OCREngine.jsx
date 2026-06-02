import { useState, useRef } from 'react'
import axios from 'axios'

const entityConfig = {
  dates:    { label: 'Dates',         color: 'text-cyan-400',   border: 'border-cyan-400/20',   bg: 'bg-cyan-400/5'   },
  amounts:  { label: 'Amounts',       color: 'text-lime-400',   border: 'border-lime-400/20',   bg: 'bg-lime-400/5'   },
  names:    { label: 'Names',         color: 'text-violet-400', border: 'border-violet-400/20', bg: 'bg-violet-400/5' },
  keywords: { label: 'Keywords',      color: 'text-orange-400', border: 'border-orange-400/20', bg: 'bg-orange-400/5' },
}

export default function OCREngine() {
  const [dragging, setDragging]   = useState(false)
  const [file, setFile]           = useState(null)
  const [preview, setPreview]     = useState(null)
  const [processing, setProcessing] = useState(false)
  const [progress, setProgress]   = useState('')
  const [result, setResult]       = useState(null)
  const [error, setError]         = useState(null)
  const [activeTab, setActiveTab] = useState('summary')
  const inputRef = useRef()

  const handleFile = (f) => {
    if (!f) return
    setFile(f)
    setResult(null)
    setError(null)
    if (f.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(f))
    } else {
      setPreview(null)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleProcess = async () => {
    if (!file) return
    setProcessing(true)
    setProgress('Uploading document...')
    setResult(null)
    setError(null)

    const formData = new FormData()
    formData.append('document', file)

    try {
      setProgress('Running OCR extraction...')
      const res = await axios.post('http://localhost:5001/api/ocr/process', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) setProgress(`Uploading... ${Math.round((e.loaded / e.total) * 100)}%`)
        }
      })
      setProgress('Analyzing with AI...')
      setResult(res.data)
      setActiveTab('summary')
    } catch (err) {
      setError(err.response?.data?.error || 'Processing failed')
    }
    setProcessing(false)
    setProgress('')
  }

  const reset = () => {
    setFile(null)
    setPreview(null)
    setResult(null)
    setError(null)
    setProgress('')
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">

      {/* Header */}
      <div className="mb-6">
        <div className="text-xs text-violet-400 tracking-widest uppercase mb-1">P — 02</div>
        <h1 className="text-2xl font-bold text-white">OCR Document Engine</h1>
        <p className="text-sm text-white/40 mt-0.5">Upload scanned documents — get instant text extraction and AI summaries</p>
      </div>

      {!result ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Upload zone */}
          <div
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !file && inputRef.current.click()}
            className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center min-h-[400px] cursor-pointer
              ${dragging ? 'border-violet-400/60 bg-violet-400/[0.06]' : 'border-white/10 hover:border-white/20 bg-white/[0.02]'}
              ${file ? 'cursor-default' : ''}`}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={e => handleFile(e.target.files[0])}
            />

            {!file && (
              <div className="text-center p-8">
                <div className="text-5xl mb-4">📄</div>
                <p className="text-white/50 text-sm mb-2">Drag & drop your document here</p>
                <p className="text-white/25 text-xs mb-4">Supports PNG, JPG, TIFF, PDF</p>
                <button className="px-4 py-2 rounded-xl border border-violet-400/30 text-violet-400 text-xs hover:bg-violet-400/10 transition-all">
                  Browse Files
                </button>
              </div>
            )}

            {file && (
              <div className="w-full h-full p-4 flex flex-col">
                {preview ? (
                  <img
                    src={preview}
                    alt="preview"
                    className="w-full h-64 object-contain rounded-xl border border-white/10 mb-4"
                  />
                ) : (
                  <div className="w-full h-64 rounded-xl border border-white/10 bg-white/[0.03] flex items-center justify-center mb-4">
                    <div className="text-center">
                      <div className="text-4xl mb-2">📋</div>
                      <p className="text-white/40 text-sm">PDF Document</p>
                    </div>
                  </div>
                )}
                <div className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.03]">
                  <div>
                    <p className="text-sm text-white/70 truncate max-w-[200px]">{file.name}</p>
                    <p className="text-xs text-white/30">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button
                    onClick={e => { e.stopPropagation(); reset() }}
                    className="text-white/20 hover:text-white/50 text-lg transition-all"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Instructions / status */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 flex-1">
              <h3 className="text-sm font-medium text-white/70 mb-4">How it works</h3>
              <div className="space-y-4">
                {[
                  { icon: '📤', step: '01', title: 'Upload Document', desc: 'Drop any scanned image or PDF into the upload zone' },
                  { icon: '🔍', step: '02', title: 'OCR Extraction', desc: 'Tesseract scans and extracts all text from the document' },
                  { icon: '🤖', step: '03', title: 'AI Analysis', desc: 'Groq AI identifies key entities, dates, amounts, and names' },
                  { icon: '📊', step: '04', title: 'Executive Summary', desc: 'Get a one-paragraph summary ready to use immediately' },
                ].map(item => (
                  <div key={item.step} className="flex gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/10 flex items-center justify-center text-sm flex-shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-white/60">{item.title}</p>
                      <p className="text-xs text-white/30 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {file && !processing && (
              <button
                onClick={handleProcess}
                className="w-full py-4 rounded-2xl bg-violet-400/10 border border-violet-400/30 text-violet-400 font-medium hover:bg-violet-400/20 transition-all"
              >
                ⚡ Process Document
              </button>
            )}

            {processing && (
              <div className="rounded-2xl border border-violet-400/20 bg-violet-400/[0.03] p-5 flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin flex-shrink-0" />
                <div>
                  <p className="text-violet-400 text-sm font-medium">Processing...</p>
                  <p className="text-white/30 text-xs mt-0.5">{progress}</p>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-red-400/20 bg-red-400/[0.03] p-4 text-red-400 text-sm">
                ❌ {error}
              </div>
            )}
          </div>
        </div>

      ) : (

        // Results view
        <div className="grid grid-cols-12 gap-4">

          {/* Left — original doc */}
          <div className="col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <span className="text-xs text-white/40 tracking-widest uppercase">Original Document</span>
                <button
                  onClick={reset}
                  className="text-xs text-white/30 hover:text-white/60 border border-white/10 px-3 py-1 rounded-lg transition-all"
                >
                  ← New Document
                </button>
              </div>
              {preview ? (
                <img src={preview} alt="document" className="w-full object-contain p-4" />
              ) : (
                <div className="p-6 text-center text-white/20 text-sm">
                  <div className="text-4xl mb-2">📋</div>
                  PDF — {file?.name}
                </div>
              )}
            </div>
          </div>

          {/* Right — results */}
          <div className="col-span-7 flex flex-col gap-4">

            {/* Doc type badge */}
            <div className="flex items-center gap-3">
              <span className="text-xs px-3 py-1.5 rounded-full border border-violet-400/30 text-violet-400 bg-violet-400/5">
                📄 {result.documentType}
              </span>
              <span className="text-xs text-white/20">Processed successfully</span>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 p-1 rounded-xl border border-white/10 bg-white/[0.02] w-fit">
              {['summary', 'entities', 'rawtext'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-lg text-xs capitalize transition-all
                    ${activeTab === tab ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/50'}`}
                >
                  {tab === 'rawtext' ? 'Raw Text' : tab}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 flex-1 overflow-y-auto max-h-[60vh]">

              {activeTab === 'summary' && (
                <div>
                  <h3 className="text-xs text-white/30 uppercase tracking-widest mb-3">Executive Summary</h3>
                  <p className="text-sm text-white/70 leading-relaxed">{result.summary}</p>
                </div>
              )}

              {activeTab === 'entities' && (
                <div className="space-y-5">
                  <h3 className="text-xs text-white/30 uppercase tracking-widest mb-3">Extracted Entities</h3>
                  {Object.entries(entityConfig).map(([key, cfg]) => (
                    <div key={key}>
                      <div className={`text-xs font-medium mb-2 ${cfg.color}`}>{cfg.label}</div>
                      <div className="flex flex-wrap gap-2">
                        {result.entities?.[key]?.length > 0
                          ? result.entities[key].map((item, i) => (
                              <span key={i} className={`text-xs px-3 py-1 rounded-full border ${cfg.border} ${cfg.bg} ${cfg.color}`}>
                                {item}
                              </span>
                            ))
                          : <span className="text-xs text-white/20">None found</span>
                        }
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'rawtext' && (
                <div>
                  <h3 className="text-xs text-white/30 uppercase tracking-widest mb-3">Extracted Raw Text</h3>
                  <pre className="text-xs text-white/50 whitespace-pre-wrap leading-relaxed font-sans">
                    {result.rawText}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}