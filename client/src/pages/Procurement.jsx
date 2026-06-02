import { useState, useEffect } from 'react'
import axios from 'axios'
import { io } from 'socket.io-client'

const socket = io('http://localhost:5001')

const statusConfig = {
  'Auto Approved':   { color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/30'  },
  'Pending Manager': { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  'Pending Finance': { color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/30' },
  'Approved':        { color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/30'  },
  'Rejected':        { color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/30'    },
}

const categories = ['Travel', 'Software', 'Hardware', 'Office Supplies', 'Training', 'Marketing', 'Other']
const departments = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations']

function RoutingBadge({ amount }) {
  const val = parseFloat(amount) || 0
  if (!amount) return null
  return (
    <div className={`text-xs px-3 py-1.5 rounded-lg border mt-1
      ${val < 100
        ? 'border-green-400/20 text-green-400 bg-green-400/5'
        : val < 1000
        ? 'border-yellow-400/20 text-yellow-400 bg-yellow-400/5'
        : 'border-orange-400/20 text-orange-400 bg-orange-400/5'
      }`}>
      {val < 100
        ? '⚡ Under $100 — will be auto approved instantly'
        : val < 1000
        ? '👤 $100–$999 — requires Manager approval'
        : '👥 $1000+ — requires Manager + Finance Admin approval'
      }
    </div>
  )
}

function AuditTrail({ trail }) {
  return (
    <div className="space-y-3">
      {trail?.map((item, i) => (
        <div key={i} className="flex gap-3">
          <div className="flex flex-col items-center">
            <div className="w-2 h-2 rounded-full bg-lime-400/60 mt-1.5 flex-shrink-0" />
            {i < trail.length - 1 && <div className="w-px flex-1 bg-white/10 mt-1" />}
          </div>
          <div className="pb-3">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-xs font-medium text-white/70">{item.action}</span>
              <span className="text-[0.6rem] text-white/20 border border-white/10 px-1.5 py-0.5 rounded">{item.role}</span>
            </div>
            <p className="text-xs text-white/40">by {item.by}</p>
            {item.comment && <p className="text-xs text-white/30 mt-0.5 italic">"{item.comment}"</p>}
            <p className="text-[0.6rem] text-white/20 mt-1">{new Date(item.timestamp).toLocaleString()}</p>
          </div>
        </div>
      ))}
    </div>
  )
}

function EmployeeView({ onSubmitted }) {
  const [form, setForm]         = useState({})
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
  const [error, setError]       = useState(null)
  const [receipt, setReceipt]   = useState(null)

  const handleChange = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const handleSubmit = async () => {
    if (!form.employeeName || !form.amount) return setError('Name and amount are required')
    setLoading(true)
    setError(null)
    try {
      const formData = new FormData()
      Object.entries(form).forEach(([k, v]) => formData.append(k, v))
      if (receipt) formData.append('receipt', receipt)

      const res = await axios.post('http://localhost:5001/api/procurement/submit', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setResult(res.data)
      onSubmitted(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Submission failed')
    }
    setLoading(false)
  }

  if (result) return (
    <div className="max-w-lg mx-auto py-8">
      <div className="rounded-2xl border border-green-400/20 bg-green-400/[0.04] p-8 text-center">
        <div className="text-4xl mb-4">✅</div>
        <h3 className="text-lg font-semibold text-white mb-1">Expense Submitted</h3>
        <p className="text-sm text-white/40 mb-4">Your expense has been logged and routed for approval</p>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-left space-y-2 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-white/40">Expense ID</span>
            <span className="font-mono text-white/70">{result.expenseId}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/40">Amount</span>
            <span className="text-white/70">${result.amount}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-white/40">Status</span>
            <span className={statusConfig[result.status]?.color}>{result.status}</span>
          </div>
        </div>
        <button
          onClick={() => { setResult(null); setForm({}); setReceipt(null) }}
          className="px-5 py-2 rounded-xl border border-white/10 text-white/40 text-sm hover:text-white/60 transition-all"
        >
          Submit Another
        </button>
      </div>
    </div>
  )

  return (
    <div className="max-w-lg mx-auto py-6">
      <h3 className="text-sm font-medium text-white/50 mb-5">Submit Expense Claim</h3>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Full Name *</label>
            <input
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-lime-400/40 transition-all"
              placeholder="Your name"
              value={form.employeeName || ''}
              onChange={e => handleChange('employeeName', e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Email</label>
            <input
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-lime-400/40 transition-all"
              placeholder="your@email.com"
              value={form.employeeEmail || ''}
              onChange={e => handleChange('employeeEmail', e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Department</label>
            <select
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-lime-400/40 transition-all"
              value={form.department || ''}
              onChange={e => handleChange('department', e.target.value)}
            >
              <option value="" className="bg-[#050810]">Select...</option>
              {departments.map(d => <option key={d} value={d} className="bg-[#050810]">{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Category</label>
            <select
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-lime-400/40 transition-all"
              value={form.category || ''}
              onChange={e => handleChange('category', e.target.value)}
            >
              <option value="" className="bg-[#050810]">Select...</option>
              {categories.map(c => <option key={c} value={c} className="bg-[#050810]">{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Amount (USD) *</label>
          <input
            type="number"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-lime-400/40 transition-all"
            placeholder="0.00"
            value={form.amount || ''}
            onChange={e => handleChange('amount', e.target.value)}
          />
          <RoutingBadge amount={form.amount} />
        </div>

        <div>
          <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Description</label>
          <textarea
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-lime-400/40 resize-none transition-all"
            placeholder="What is this expense for?"
            rows={3}
            value={form.description || ''}
            onChange={e => handleChange('description', e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-white/30 uppercase tracking-widest block mb-1.5">Receipt</label>
          <div
            onClick={() => document.getElementById('receipt-input').click()}
            className="w-full border border-dashed border-white/10 rounded-xl px-4 py-4 text-center cursor-pointer hover:border-white/20 transition-all"
          >
            <input
              id="receipt-input"
              type="file"
              accept="image/*,.pdf"
              className="hidden"
              onChange={e => setReceipt(e.target.files[0])}
            />
            {receipt
              ? <p className="text-sm text-lime-400">{receipt.name}</p>
              : <p className="text-sm text-white/20">Click to upload receipt (optional)</p>
            }
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-xl border border-red-400/20 bg-red-400/[0.03] text-red-400 text-xs">
            ❌ {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-3 rounded-xl bg-lime-400/10 border border-lime-400/30 text-lime-400 font-medium text-sm hover:bg-lime-400/20 transition-all disabled:opacity-50"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-3 h-3 border border-lime-400/30 border-t-lime-400 rounded-full animate-spin" />
              Submitting...
            </span>
          ) : '📤 Submit Expense'}
        </button>
      </div>
    </div>
  )
}

function ManagerView({ role }) {
  const [expenses, setExpenses] = useState([])
  const [selected, setSelected] = useState(null)
  const [comment, setComment]   = useState('')
  const [loading, setLoading]   = useState(false)

  const isFinance = role === 'finance'

  const fetchExpenses = async () => {
    const res = await axios.get('http://localhost:5001/api/procurement/expenses')
    setExpenses(res.data)
  }

  useEffect(() => {
    fetchExpenses()
    socket.on('new_expense', exp => setExpenses(prev => [exp, ...prev]))
    socket.on('expense_updated', updated => {
      setExpenses(prev => prev.map(e => e._id === updated._id ? updated : e))
      if (selected?._id === updated._id) setSelected(updated)
    })
    return () => { socket.off('new_expense'); socket.off('expense_updated') }
  }, [selected])

  const handleAction = async (action) => {
    if (!selected) return
    setLoading(true)
    try {
      const endpoint = isFinance ? 'finance' : 'manager'
      const payload = isFinance
        ? { action, adminName: 'Finance Admin', comment }
        : { action, managerName: 'Manager', comment }
      await axios.patch(`http://localhost:5001/api/procurement/expenses/${selected._id}/${endpoint}`, payload)
      setComment('')
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  const filteredExpenses = expenses.filter(e => {
    if (isFinance) return e.status === 'Pending Finance'
    return e.status === 'Pending Manager'
  })

  const canAct = selected && (
    isFinance
      ? selected.status === 'Pending Finance'
      : selected.status === 'Pending Manager'
  )

  return (
    <div className="flex h-full gap-4">
      {/* List */}
      <div className="w-72 flex-shrink-0 overflow-y-auto rounded-2xl border border-white/10 bg-white/[0.02]">
        <div className="px-4 py-3 border-b border-white/10">
          <p className="text-xs text-white/30 uppercase tracking-widest">
            {isFinance ? 'Pending Finance Review' : 'Pending Manager Review'}
          </p>
          <p className="text-xs text-white/20 mt-0.5">{filteredExpenses.length} pending</p>
        </div>
        {filteredExpenses.length === 0 && (
          <div className="p-6 text-center text-white/20 text-xs">No pending expenses</div>
        )}
        {filteredExpenses.map(exp => (
          <div
            key={exp._id}
            onClick={() => setSelected(exp)}
            className={`p-4 border-b border-white/5 cursor-pointer transition-all hover:bg-white/[0.03]
              ${selected?._id === exp._id ? 'bg-white/[0.05] border-l-2 border-l-lime-400' : ''}`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-mono text-white/40">{exp.expenseId}</span>
              <span className="text-sm font-semibold text-lime-400">${exp.amount}</span>
            </div>
            <p className="text-sm text-white/70">{exp.employeeName}</p>
            <p className="text-xs text-white/30">{exp.department} · {exp.category}</p>
            <span className={`text-[0.6rem] px-2 py-0.5 rounded-full border mt-1 inline-block ${statusConfig[exp.status]?.color} ${statusConfig[exp.status]?.bg} ${statusConfig[exp.status]?.border}`}>
              {exp.status}
            </span>
          </div>
        ))}
      </div>

      {/* Detail */}
      <div className="flex-1 rounded-2xl border border-white/10 bg-white/[0.02] overflow-y-auto">
        {!selected ? (
          <div className="flex h-full items-center justify-center text-white/20 text-sm">
            Select an expense to review
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-mono text-sm text-white/40">{selected.expenseId}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${statusConfig[selected.status]?.color} ${statusConfig[selected.status]?.bg} ${statusConfig[selected.status]?.border}`}>
                    {selected.status}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-white">${selected.amount} — {selected.category}</h3>
                <p className="text-sm text-white/40">{selected.employeeName} · {selected.department}</p>
              </div>
              {selected.receiptUrl && (
                <a>
                  href={`http://localhost:5001${selected.receiptUrl}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-white/30 hover:text-white/60 transition-all"
              
                  📎 View Receipt
                </a>
              )}
            </div>

            {/* Description */}
            {selected.description && (
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <p className="text-xs text-white/30 uppercase tracking-widest mb-2">Description</p>
                <p className="text-sm text-white/60">{selected.description}</p>
              </div>
            )}

            {/* Routing info */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-xs text-white/30 uppercase tracking-widest mb-3">Approval Chain</p>
              <div className="flex items-center gap-3">
                <div className={`flex-1 p-3 rounded-lg border text-center text-xs
                  ${selected.managerApproval === 'Approved' ? 'border-green-400/20 bg-green-400/5 text-green-400'
                  : selected.managerApproval === 'Rejected' ? 'border-red-400/20 bg-red-400/5 text-red-400'
                  : 'border-yellow-400/20 bg-yellow-400/5 text-yellow-400'}`}>
                  <div className="font-medium mb-0.5">Manager</div>
                  {selected.managerApproval}
                </div>
                <div className="text-white/20">→</div>
                <div className={`flex-1 p-3 rounded-lg border text-center text-xs
                  ${selected.financeApproval === 'Not Required' ? 'border-white/10 bg-white/[0.02] text-white/20'
                  : selected.financeApproval === 'Approved' ? 'border-green-400/20 bg-green-400/5 text-green-400'
                  : selected.financeApproval === 'Rejected' ? 'border-red-400/20 bg-red-400/5 text-red-400'
                  : 'border-orange-400/20 bg-orange-400/5 text-orange-400'}`}>
                  <div className="font-medium mb-0.5">Finance Admin</div>
                  {selected.financeApproval}
                </div>
              </div>
            </div>

            {/* Action panel */}
            {canAct && (
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 space-y-3">
                <p className="text-xs text-white/30 uppercase tracking-widest">Your Decision</p>
                <textarea
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-lime-400/40 resize-none transition-all"
                  placeholder="Add a comment (optional)"
                  rows={2}
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => handleAction('Approved')}
                    disabled={loading}
                    className="flex-1 py-2.5 rounded-xl bg-green-400/10 border border-green-400/30 text-green-400 text-sm font-medium hover:bg-green-400/20 transition-all disabled:opacity-50"
                  >
                    ✓ Approve
                  </button>
                  <button
                    onClick={() => handleAction('Rejected')}
                    disabled={loading}
                    className="flex-1 py-2.5 rounded-xl bg-red-400/10 border border-red-400/30 text-red-400 text-sm font-medium hover:bg-red-400/20 transition-all disabled:opacity-50"
                  >
                    ✕ Reject
                  </button>
                </div>
              </div>
            )}

            {/* Audit trail */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-xs text-white/30 uppercase tracking-widest mb-4">Audit Trail</p>
              <AuditTrail trail={selected.auditTrail} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Procurement() {
  const [view, setView]         = useState('employee')
  const [newExpenses, setNewExpenses] = useState(0)

  const handleSubmitted = () => {
    if (view !== 'manager' && view !== 'finance') setNewExpenses(prev => prev + 1)
  }

  const views = [
    { key: 'employee', label: '👤 Employee',      },
    { key: 'manager',  label: '🏢 Manager',        },
    { key: 'finance',  label: '💰 Finance Admin',  },
  ]

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col" style={{ minheight: 'calc(100vh - 80px)' }}>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-lime-400 tracking-widest uppercase mb-1">P — 05</div>
          <h1 className="text-2xl font-bold text-white">Procurement & Expense Workflow</h1>
          <p className="text-sm text-white/40 mt-0.5">Rule-based multi-tier approval with RBAC and full audit trail</p>
        </div>
        <div className="flex gap-2">
          {views.map(v => (
            <button
              key={v.key}
              onClick={() => { setView(v.key); if (v.key !== 'employee') setNewExpenses(0) }}
              className={`px-4 py-2 rounded-xl border text-sm transition-all relative
                ${view === v.key ? 'border-lime-400/40 text-lime-400 bg-lime-400/10' : 'border-white/10 text-white/30 hover:text-white/50'}`}
            >
              {v.label}
              {v.key !== 'employee' && newExpenses > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-400 text-white text-[0.55rem] flex items-center justify-center">
                  {newExpenses}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {view === 'employee' && <EmployeeView onSubmitted={handleSubmitted} />}
        {view === 'manager'  && (
          <div className="h-full rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
            <ManagerView role="manager" />
          </div>
        )}
        {view === 'finance'  && (
          <div className="h-full rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
            <ManagerView role="finance" />
          </div>
        )}
      </div>
    </div>
  )
}