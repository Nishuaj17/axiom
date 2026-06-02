import { useState } from 'react'
import axios from 'axios'

const fields = [
  { key: 'name',     label: 'Product Name',  placeholder: 'e.g. Wireless Noise-Cancelling Headphones', required: true },
  { key: 'category', label: 'Category',      placeholder: 'e.g. Electronics, Fashion, Home & Living' },
  { key: 'material', label: 'Material',      placeholder: 'e.g. Aluminum, Cotton, Leather' },
  { key: 'weight',   label: 'Weight',        placeholder: 'e.g. 250g, 1.2kg' },
  { key: 'color',    label: 'Color',         placeholder: 'e.g. Matte Black, Rose Gold' },
  { key: 'price',    label: 'Price',         placeholder: 'e.g. $49.99, ₹3,999' },
  { key: 'extras',   label: 'Extra Details', placeholder: 'Any other features, USPs, or selling points' },
]

const platformConfig = {
  seo: {
    label: 'SEO Web Description',
    icon: '🔍',
    color: 'text-orange-400',
    border: 'border-orange-400/20',
    bg: 'bg-orange-400/5',
    activeBorder: 'border-orange-400/50',
  },
  instagram: {
    label: 'Instagram Caption',
    icon: '📸',
    color: 'text-pink-400',
    border: 'border-pink-400/20',
    bg: 'bg-pink-400/5',
    activeBorder: 'border-pink-400/50',
  },
  linkedin: {
    label: 'LinkedIn Post',
    icon: '💼',
    color: 'text-cyan-400',
    border: 'border-cyan-400/20',
    bg: 'bg-cyan-400/5',
    activeBorder: 'border-cyan-400/50',
  },
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button
      onClick={copy}
      className="text-xs px-3 py-1 rounded-lg border border-white/10 text-white/30 hover:text-white/60 hover:border-white/20 transition-all"
    >
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  )
}

export default function ProductCatalog() {
  const [form, setForm]           = useState({})
  const [loading, setLoading]     = useState(false)
  const [result, setResult]       = useState(null)
  const [error, setError]         = useState(null)
  const [activeTab, setActiveTab] = useState('seo')

  const handleChange = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const handleGenerate = async () => {
    if (!form.name) return setError('Product name is required')
    setLoading(true)
    setResult(null)
    setError(null)
    try {
      const res = await axios.post('http://localhost:5001/api/catalog/generate', form)
      setResult(res.data)
      setActiveTab('seo')
    } catch (err) {
      setError(err.response?.data?.error || 'Generation failed')
    }
    setLoading(false)
  }

  const reset = () => {
    setForm({})
    setResult(null)
    setError(null)
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">

      <div className="mb-6">
        <div className="text-xs text-orange-400 tracking-widest uppercase mb-1">P — 03</div>
        <h1 className="text-2xl font-bold text-white">Product Catalog Generator</h1>
        <p className="text-sm text-white/40 mt-0.5">Enter product specs — get SEO copy, Instagram captions, and LinkedIn posts instantly</p>
      </div>

      <div className="grid grid-cols-12 gap-6">

        {/* Input form */}
        <div className="col-span-12 lg:col-span-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <h3 className="text-sm font-medium text-white/60 mb-5">Product Specifications</h3>
            <div className="space-y-4">
              {fields.map(field => (
                <div key={field.key}>
                  <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">
                    {field.label} {field.required && <span className="text-orange-400">*</span>}
                  </label>
                  {field.key === 'extras' ? (
                    <textarea
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-orange-400/40 resize-none transition-all"
                      placeholder={field.placeholder}
                      rows={3}
                      value={form[field.key] || ''}
                      onChange={e => handleChange(field.key, e.target.value)}
                    />
                  ) : (
                    <input
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-orange-400/40 transition-all"
                      placeholder={field.placeholder}
                      value={form[field.key] || ''}
                      onChange={e => handleChange(field.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-xl border border-red-400/20 bg-red-400/[0.03] text-red-400 text-xs">
                ❌ {error}
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleGenerate}
                disabled={loading}
                className="flex-1 py-3 rounded-xl bg-orange-400/10 border border-orange-400/30 text-orange-400 font-medium text-sm hover:bg-orange-400/20 transition-all disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3 h-3 border border-orange-400/30 border-t-orange-400 rounded-full animate-spin" />
                    Generating...
                  </span>
                ) : '⚡ Generate Copy'}
              </button>
              {result && (
                <button
                  onClick={reset}
                  className="px-4 py-3 rounded-xl border border-white/10 text-white/30 text-sm hover:text-white/50 transition-all"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="col-span-12 lg:col-span-7">
          {!result && !loading && (
            <div className="h-full min-h-[400px] rounded-2xl border border-dashed border-white/10 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-3">✨</div>
                <p className="text-white/30 text-sm">Fill in product details and click Generate</p>
                <p className="text-white/15 text-xs mt-1">3 platform-specific copies will appear here</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="h-full min-h-[400px] rounded-2xl border border-orange-400/20 bg-orange-400/[0.03] flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-orange-400/30 border-t-orange-400 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-orange-400 text-sm">Generating marketing copy...</p>
                <p className="text-white/20 text-xs mt-1">Writing SEO, Instagram & LinkedIn content</p>
              </div>
            </div>
          )}

          {result && (
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                {Object.entries(platformConfig).map(([key, cfg]) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-medium transition-all
                      ${activeTab === key
                        ? `${cfg.activeBorder} ${cfg.color} ${cfg.bg}`
                        : 'border-white/10 text-white/30 hover:text-white/50'
                      }`}
                  >
                    <span>{cfg.icon}</span>
                    {cfg.label}
                  </button>
                ))}
              </div>

              {activeTab === 'seo' && (
                <div className="rounded-2xl border border-orange-400/20 bg-white/[0.02] p-6 space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/30 uppercase tracking-widest">SEO Title</span>
                      <CopyButton text={result.seo?.title} />
                    </div>
                    <p className="text-base font-semibold text-white">{result.seo?.title}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/30 uppercase tracking-widest">Product Description</span>
                      <CopyButton text={result.seo?.description} />
                    </div>
                    <p className="text-sm text-white/60 leading-relaxed">{result.seo?.description}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/30 uppercase tracking-widest">Meta Description</span>
                      <CopyButton text={result.seo?.metaDescription} />
                    </div>
                    <p className="text-sm text-white/50 italic">{result.seo?.metaDescription}</p>
                  </div>
                </div>
              )}

              {activeTab === 'instagram' && (
                <div className="rounded-2xl border border-pink-400/20 bg-white/[0.02] p-6 space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/30 uppercase tracking-widest">Caption</span>
                      <CopyButton text={result.instagram?.caption} />
                    </div>
                    <p className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap">{result.instagram?.caption}</p>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/30 uppercase tracking-widest">Hashtags</span>
                      <CopyButton text={result.instagram?.hashtags?.map(t => `#${t}`).join(' ')} />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {result.instagram?.hashtags?.map((tag, i) => (
                        <span key={i} className="text-xs px-2 py-1 rounded-full border border-pink-400/20 text-pink-400 bg-pink-400/5">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'linkedin' && (
                <div className="rounded-2xl border border-cyan-400/20 bg-white/[0.02] p-6 space-y-5">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-white/30 uppercase tracking-widest">LinkedIn Post</span>
                      <CopyButton text={result.linkedin?.post} />
                    </div>
                    <p className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap">{result.linkedin?.post}</p>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-white/30 uppercase tracking-widest">Search & Category Tags</span>
                  <CopyButton text={result.tags?.join(', ')} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {result.tags?.map((tag, i) => (
                    <span key={i} className="text-xs px-3 py-1 rounded-lg border border-white/10 text-white/40 bg-white/[0.02]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}