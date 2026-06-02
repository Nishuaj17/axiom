import { useState, useEffect } from 'react'
import axios from 'axios'

const priorityConfig = {
  High:   { color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/30'    },
  Medium: { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  Low:    { color: 'text-cyan-400',   bg: 'bg-cyan-400/10',   border: 'border-cyan-400/30'   },
}

const statusConfig = {
  Pending:    { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  InProgress: { color: 'text-cyan-400',   bg: 'bg-cyan-400/10',   border: 'border-cyan-400/30'   },
  Resolved:   { color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/30'  },
}

const categoryIcons = { Water: '💧', Electricity: '⚡', Road: '🛣', Garbage: '🗑', Other: '📋' }

export default function ComplaintDesk() {
  const [view, setView]           = useState('register')
  const [complaints, setComplaints] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [selected, setSelected]   = useState(null)
  const [loading, setLoading]     = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess]     = useState(null)
  const [form, setForm]           = useState({ userName: '', category: 'Water', priority: 'High', description: '' })

  const fetchComplaints = async () => {
    setLoading(true)
    const res = await axios.get('http://localhost:5001/api/complaint/list')
    setComplaints(res.data)
    setLoading(false)
  }

  const fetchAnalytics = async () => {
    const res = await axios.get('http://localhost:5001/api/complaint/analytics')
    setAnalytics(res.data)
  }

  useEffect(() => {
    if (view === 'list' || view === 'analytics') fetchComplaints()
    if (view === 'analytics') fetchAnalytics()
  }, [view])

  const handleRegister = async () => {
    if (!form.userName.trim()) return
    setSubmitting(true)
    try {
      const res = await axios.post('http://localhost:5001/api/complaint/register', form)
      setSuccess(res.data)
      setForm({ userName: '', category: 'Water', priority: 'High', description: '' })
    } catch (err) {
      alert(err.response?.data?.error || 'Registration failed')
    }
    setSubmitting(false)
  }

  const updateStatus = async (ticketId, status) => {
    await axios.patch(`http://localhost:5001/api/complaint/update/${ticketId}`, { status })
    fetchComplaints()
    if (selected?.ticketId === ticketId) setSelected(prev => ({ ...prev, status }))
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-indigo-400 tracking-widest uppercase mb-1">P — 09</div>
          <h1 className="text-2xl font-bold text-white">Smart Complaint Desk</h1>
          <p className="text-sm text-white/40 mt-0.5">City complaint management with AI resolution suggestions</p>
        </div>
        <div className="flex gap-2">
          {[
            { key: 'register',  label: '📝 Register'  },
            { key: 'list',      label: '📋 All Tickets'},
            { key: 'analytics', label: '📊 Analytics' },
          ].map(v => (
            <button key={v.key} onClick={() => { setView(v.key); setSuccess(null) }}
              className={`px-4 py-2 rounded-xl border text-sm transition-all
                ${view === v.key ? 'border-indigo-400/40 text-indigo-400 bg-indigo-400/10' : 'border-white/10 text-white/30 hover:text-white/50'}`}>
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Register */}
      {view === 'register' && (
        <div className="max-w-lg mx-auto">
          {success ? (
            <div className="rounded-2xl border border-green-400/20 bg-green-400/[0.04] p-8 text-center">
              <div className="text-4xl mb-4">✅</div>
              <h3 className="text-lg font-semibold text-white mb-1">Complaint Registered</h3>
              <p className="text-sm text-white/40 mb-4">Ticket #{success.ticketId} created successfully</p>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left space-y-2 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Ticket ID</span>
                  <span className="text-white/70 font-mono">#{success.ticketId}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Category</span>
                  <span className="text-white/70">{categoryIcons[success.category]} {success.category}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/40">Priority</span>
                  <span className={priorityConfig[success.priority]?.color}>{success.priority}</span>
                </div>
              </div>
              {success.aiSuggestion && (
                <div className="rounded-xl border border-indigo-400/20 bg-indigo-400/[0.04] p-4 text-left">
                  <p className="text-xs text-indigo-400 uppercase tracking-widest mb-1">AI Suggestion</p>
                  <p className="text-sm text-white/60">{success.aiSuggestion}</p>
                </div>
              )}
              <button onClick={() => setSuccess(null)}
                className="mt-4 px-5 py-2 rounded-xl border border-white/10 text-white/40 text-sm hover:text-white/60 transition-all">
                Register Another
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 space-y-4">
              <h3 className="text-sm font-medium text-white/50">File a Complaint</h3>
              <div>
                <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Your Name *</label>
                <input className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-indigo-400/40 transition-all"
                  placeholder="Full name" value={form.userName} onChange={e => setForm(p => ({ ...p, userName: e.target.value }))} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Category</label>
                  <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                    value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
                    {['Water','Electricity','Road','Garbage','Other'].map(c => <option key={c} value={c} className="bg-[#050810]">{categoryIcons[c]} {c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Priority</label>
                  <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
                    value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}>
                    {['High','Medium','Low'].map(p => <option key={p} value={p} className="bg-[#050810]">{p}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Description</label>
                <textarea className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-indigo-400/40 resize-none transition-all"
                  placeholder="Describe your complaint in detail..." rows={4}
                  value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
              </div>
              <button onClick={handleRegister} disabled={submitting}
                className="w-full py-3 rounded-xl bg-indigo-400/10 border border-indigo-400/30 text-indigo-400 font-medium text-sm hover:bg-indigo-400/20 transition-all disabled:opacity-50">
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-3 h-3 border border-indigo-400/30 border-t-indigo-400 rounded-full animate-spin" />
                    Registering...
                  </span>
                ) : '📝 Register Complaint'}
              </button>
            </div>
          )}
        </div>
      )}

      {/* List */}
      {view === 'list' && (
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-5 overflow-y-auto max-h-[70vh] rounded-2xl border border-white/10 bg-white/[0.02]">
            <div className="px-4 py-3 border-b border-white/10">
              <p className="text-xs text-white/30 uppercase tracking-widest">All Complaints ({complaints.length})</p>
            </div>
            {loading && <div className="p-6 text-center text-white/20 text-sm">Loading...</div>}
            {complaints.map(c => (
              <div key={c._id} onClick={() => setSelected(c)}
                className={`p-4 border-b border-white/5 cursor-pointer transition-all hover:bg-white/[0.03]
                  ${selected?._id === c._id ? 'bg-white/[0.05] border-l-2 border-l-indigo-400' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-white/40">#{c.ticketId}</span>
                  <span className={`text-[0.6rem] px-2 py-0.5 rounded-full border ${priorityConfig[c.priority]?.color} ${priorityConfig[c.priority]?.bg} ${priorityConfig[c.priority]?.border}`}>
                    {c.priority}
                  </span>
                </div>
                <p className="text-sm text-white/70">{c.userName}</p>
                <p className="text-xs text-white/30">{categoryIcons[c.category]} {c.category}</p>
                <span className={`text-[0.6rem] px-2 py-0.5 rounded-full border mt-1 inline-block ${statusConfig[c.status]?.color} ${statusConfig[c.status]?.bg} ${statusConfig[c.status]?.border}`}>
                  {c.status}
                </span>
              </div>
            ))}
          </div>

          <div className="col-span-7 rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
            {!selected ? (
              <div className="h-full flex items-center justify-center text-white/20 text-sm">Select a complaint to view details</div>
            ) : (
              <div className="p-6 space-y-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm text-white/40">#{selected.ticketId}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityConfig[selected.priority]?.color} ${priorityConfig[selected.priority]?.bg} ${priorityConfig[selected.priority]?.border}`}>
                        {selected.priority}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${statusConfig[selected.status]?.color} ${statusConfig[selected.status]?.bg} ${statusConfig[selected.status]?.border}`}>
                        {selected.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{selected.userName}</h3>
                    <p className="text-xs text-white/30">{categoryIcons[selected.category]} {selected.category} · {new Date(selected.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>

                {selected.description && (
                  <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                    <p className="text-xs text-white/30 uppercase tracking-widest mb-2">Description</p>
                    <p className="text-sm text-white/60">{selected.description}</p>
                  </div>
                )}

                {selected.aiSuggestion && (
                  <div className="rounded-xl border border-indigo-400/20 bg-indigo-400/[0.03] p-4">
                    <p className="text-xs text-indigo-400 uppercase tracking-widest mb-2">🤖 AI Resolution Suggestion</p>
                    <p className="text-sm text-white/60">{selected.aiSuggestion}</p>
                  </div>
                )}

                <div>
                  <p className="text-xs text-white/30 uppercase tracking-widest mb-2">Update Status</p>
                  <div className="flex gap-2">
                    {['Pending','InProgress','Resolved'].map(s => (
                      <button key={s} onClick={() => updateStatus(selected.ticketId, s)}
                        className={`flex-1 py-2 rounded-xl border text-xs transition-all
                          ${selected.status === s ? `${statusConfig[s]?.color} ${statusConfig[s]?.bg} ${statusConfig[s]?.border}` : 'border-white/10 text-white/30 hover:text-white/50'}`}>
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Analytics */}
      {view === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-5 gap-3">
            {[
              { label: 'Total',        val: analytics.total,        color: 'text-white'        },
              { label: 'Pending',      val: analytics.pending,      color: 'text-yellow-400'   },
              { label: 'In Progress',  val: analytics.inProgress,   color: 'text-cyan-400'     },
              { label: 'Resolved',     val: analytics.resolved,     color: 'text-green-400'    },
              { label: 'High Priority',val: analytics.highPriority, color: 'text-red-400'      },
            ].map(s => (
              <div key={s.label} className="rounded-xl border border-white/10 bg-white/[0.02] p-5 text-center">
                <div className={`text-3xl font-black ${s.color}`}>{s.val}</div>
                <div className="text-xs text-white/30 mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <p className="text-xs text-white/30 uppercase tracking-widest mb-5">Complaints by Category</p>
            <div className="space-y-3">
              {analytics.byCategory.map(c => (
                <div key={c.category} className="flex items-center gap-4">
                  <span className="text-sm text-white/50 w-28">{categoryIcons[c.category]} {c.category}</span>
                  <div className="flex-1 h-2 rounded-full bg-white/5">
                    <div className="h-full rounded-full bg-indigo-400 transition-all duration-500"
                      style={{ width: analytics.total ? `${(c.count / analytics.total) * 100}%` : '0%' }} />
                  </div>
                  <span className="text-sm text-white/40 w-6 text-right">{c.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}