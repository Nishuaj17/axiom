import { useState } from 'react'
import axios from 'axios'

const priorityLabel = { 1: 'High', 2: 'Medium', 3: 'Low' }
const priorityConfig = {
  1: { color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/30'    },
  2: { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  3: { color: 'text-cyan-400',   bg: 'bg-cyan-400/10',   border: 'border-cyan-400/30'   },
}

const DEFAULT_SLOTS = [
  { slotId: 'S1', time: '9AM–11AM',  capacity: 3 },
  { slotId: 'S2', time: '11AM–1PM',  capacity: 2 },
  { slotId: 'S3', time: '1PM–3PM',   capacity: 2 },
  { slotId: 'S4', time: '3PM–5PM',   capacity: 3 },
  { slotId: 'S5', time: '5PM–7PM',   capacity: 2 },
]

const DEFAULT_ORDERS = [
  { orderId: 'O1',  preferredSlot: 'S1', priority: 1 },
  { orderId: 'O2',  preferredSlot: 'S1', priority: 1 },
  { orderId: 'O3',  preferredSlot: 'S1', priority: 2 },
  { orderId: 'O4',  preferredSlot: 'S1', priority: 1 },
  { orderId: 'O5',  preferredSlot: 'S2', priority: 2 },
  { orderId: 'O6',  preferredSlot: 'S2', priority: 3 },
  { orderId: 'O7',  preferredSlot: 'S2', priority: 1 },
  { orderId: 'O8',  preferredSlot: 'S3', priority: 2 },
  { orderId: 'O9',  preferredSlot: 'S3', priority: 3 },
  { orderId: 'O10', preferredSlot: 'S5', priority: 1 },
  { orderId: 'O11', preferredSlot: 'S5', priority: 2 },
  { orderId: 'O12', preferredSlot: 'S5', priority: 2 },
  { orderId: 'O13', preferredSlot: 'S5', priority: 3 },
]

function SlotGrid({ slots, summary }) {
  const summaryMap = {}
  summary?.forEach(s => summaryMap[s.slotId] = s)

  return (
    <div className="grid grid-cols-5 gap-3">
      {slots.map(slot => {
        const s = summaryMap[slot.slotId]
        const used = s ? s.used : 0
        const pct = s ? (s.used / slot.capacity) * 100 : 0
        const barColor = pct === 100 ? 'bg-red-400' : pct >= 60 ? 'bg-yellow-400' : 'bg-emerald-400'
        return (
          <div key={slot.slotId} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono text-emerald-400">{slot.slotId}</span>
              <span className={`text-[0.6rem] px-1.5 py-0.5 rounded border ${pct === 100 ? 'border-red-400/30 text-red-400' : 'border-white/10 text-white/30'}`}>
                {pct === 100 ? 'FULL' : 'OPEN'}
              </span>
            </div>
            <p className="text-xs text-white/50 mb-3">{slot.time}</p>
            <div className="h-1.5 rounded-full bg-white/5 mb-2">
              <div className={`h-full rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs text-white/30">{used}/{slot.capacity} filled</p>
          </div>
        )
      })}
    </div>
  )
}

export default function DeliverySlot() {
  const [slots, setSlots]         = useState(DEFAULT_SLOTS)
  const [orders, setOrders]       = useState(DEFAULT_ORDERS)
  const [result, setResult]       = useState(null)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)
  const [tab, setTab]             = useState('visual')
  const [jsonInput, setJsonInput] = useState('')
  const [inputMode, setInputMode] = useState('sample')
  const [newOrder, setNewOrder]   = useState({ orderId: '', preferredSlot: 'S1', priority: 1 })

  const allocate = async (s = slots, o = orders) => {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await axios.post('http://localhost:5001/api/delivery/allocate', { slots: s, orders: o })
      setResult(res.data)
      setTab('visual')
    } catch (err) {
      setError(err.response?.data?.error || 'Allocation failed')
    }
    setLoading(false)
  }

  const handleJsonSubmit = () => {
    try {
      const parsed = JSON.parse(jsonInput)
      if (!parsed.slots || !parsed.orders) return setError('JSON must have "slots" and "orders" keys')
      setSlots(parsed.slots)
      setOrders(parsed.orders)
      allocate(parsed.slots, parsed.orders)
    } catch {
      setError('Invalid JSON format')
    }
  }

  const addOrder = () => {
    if (!newOrder.orderId.trim()) return
    const updated = [...orders, { ...newOrder, priority: parseInt(newOrder.priority) }]
    setOrders(updated)
    setNewOrder({ orderId: '', preferredSlot: slots[0]?.slotId || 'S1', priority: 1 })
  }

  const stats = result ? {
    total:       result.results.length,
    assigned:    result.results.filter(r => !r.unassigned).length,
    reallocated: result.results.filter(r => r.reallocated).length,
    unassigned:  result.results.filter(r => r.unassigned).length,
  } : null

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">

      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="text-xs text-emerald-400 tracking-widest uppercase mb-1">P — 06</div>
          <h1 className="text-2xl font-bold text-white">Smart Delivery Slot Allocator</h1>
          <p className="text-sm text-white/40 mt-0.5">Priority-based order assignment with intelligent reallocation</p>
        </div>
        <div className="flex gap-2">
          {['sample', 'json', 'form'].map(m => (
            <button key={m} onClick={() => setInputMode(m)}
              className={`px-3 py-1.5 rounded-lg border text-xs transition-all
                ${inputMode === m ? 'border-emerald-400/40 text-emerald-400 bg-emerald-400/10' : 'border-white/10 text-white/30 hover:text-white/50'}`}>
              {m === 'sample' ? '⚡ Sample Data' : m === 'json' ? '{ } JSON Input' : '+ Add Orders'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">

        <div className="col-span-4 space-y-4">

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <p className="text-xs text-white/30 uppercase tracking-widest mb-3">Delivery Slots</p>
            <div className="space-y-2">
              {slots.map((slot, i) => (
                <div key={i} className="flex items-center gap-2 p-2 rounded-lg bg-white/[0.02] border border-white/5">
                  <span className="text-xs font-mono text-emerald-400 w-6">{slot.slotId}</span>
                  <span className="text-xs text-white/50 flex-1">{slot.time}</span>
                  <span className="text-xs text-white/30">cap: {slot.capacity}</span>
                </div>
              ))}
            </div>
          </div>

          {inputMode === 'json' && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 space-y-3">
              <p className="text-xs text-white/30 uppercase tracking-widest">Paste JSON Input</p>
              <textarea
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white/70 font-mono outline-none focus:border-emerald-400/40 resize-none"
                rows={10}
                placeholder={`{\n  "slots": [...],\n  "orders": [...]\n}`}
                value={jsonInput}
                onChange={e => setJsonInput(e.target.value)}
              />
              <button onClick={handleJsonSubmit}
                className="w-full py-2.5 rounded-xl bg-emerald-400/10 border border-emerald-400/30 text-emerald-400 text-sm hover:bg-emerald-400/20 transition-all">
                Parse & Allocate →
              </button>
            </div>
          )}

          {inputMode === 'form' && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 space-y-3">
              <p className="text-xs text-white/30 uppercase tracking-widest">Add Order</p>
              <input
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/20 outline-none focus:border-emerald-400/40"
                placeholder="Order ID (e.g. O14)"
                value={newOrder.orderId}
                onChange={e => setNewOrder(p => ({ ...p, orderId: e.target.value }))}
              />
              <select
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none"
                value={newOrder.preferredSlot}
                onChange={e => setNewOrder(p => ({ ...p, preferredSlot: e.target.value }))}
              >
                {slots.map(s => <option key={s.slotId} value={s.slotId} className="bg-[#050810]">{s.slotId} — {s.time}</option>)}
              </select>
              <select
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white outline-none"
                value={newOrder.priority}
                onChange={e => setNewOrder(p => ({ ...p, priority: parseInt(e.target.value) }))}
              >
                <option value={1} className="bg-[#050810]">High Priority</option>
                <option value={2} className="bg-[#050810]">Medium Priority</option>
                <option value={3} className="bg-[#050810]">Low Priority</option>
              </select>
              <button onClick={addOrder}
                className="w-full py-2 rounded-xl border border-white/10 text-white/40 text-sm hover:text-white/60 transition-all">
                + Add Order ({orders.length} total)
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs text-white/30 uppercase tracking-widest">Orders Queue</p>
              <span className="text-xs text-white/20">{orders.length} orders</span>
            </div>
            <div className="space-y-1.5 max-h-52 overflow-y-auto">
              {orders.map((o, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="text-white/40 font-mono w-8">{o.orderId}</span>
                  <span className="text-white/30">→ {o.preferredSlot}</span>
                  <span className={`ml-auto px-2 py-0.5 rounded-full border text-[0.6rem] ${priorityConfig[o.priority]?.color} ${priorityConfig[o.priority]?.bg} ${priorityConfig[o.priority]?.border}`}>
                    {priorityLabel[o.priority]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => allocate()}
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-emerald-400/10 border border-emerald-400/30 text-emerald-400 font-medium hover:bg-emerald-400/20 transition-all disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-3 h-3 border border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin" />
                Allocating...
              </span>
            ) : '⚡ Run Allocation Engine'}
          </button>

          {error && (
            <div className="p-3 rounded-xl border border-red-400/20 bg-red-400/[0.03] text-red-400 text-xs">❌ {error}</div>
          )}
        </div>

        <div className="col-span-8 space-y-4">

          {!result && !loading && (
            <div className="h-96 rounded-2xl border border-dashed border-white/10 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-3">📦</div>
                <p className="text-white/30 text-sm">Configure orders and run the allocation engine</p>
                <p className="text-white/15 text-xs mt-1">Sample data is preloaded — just hit Run</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="h-96 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.03] flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-emerald-400/30 border-t-emerald-400 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-emerald-400 text-sm">Running allocation engine...</p>
              </div>
            </div>
          )}

          {result && (
            <>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'Total Orders', val: stats.total,       color: 'text-white'       },
                  { label: 'Assigned',     val: stats.assigned,    color: 'text-emerald-400' },
                  { label: 'Reallocated',  val: stats.reallocated, color: 'text-yellow-400'  },
                  { label: 'Unassigned',   val: stats.unassigned,  color: 'text-red-400'     },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-center">
                    <div className={`text-2xl font-black ${s.color}`}>{s.val}</div>
                    <div className="text-xs text-white/30 mt-1">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="flex gap-1 p-1 rounded-xl border border-white/10 bg-white/[0.02] w-fit">
                {['visual', 'table'].map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`px-4 py-1.5 rounded-lg text-xs capitalize transition-all
                      ${tab === t ? 'bg-white/10 text-white' : 'text-white/30 hover:text-white/50'}`}>
                    {t === 'visual' ? '🗂 Slot View' : '📋 Order Table'}
                  </button>
                ))}
              </div>

              {tab === 'visual' && (
                <div className="space-y-4">
                  <SlotGrid slots={slots} summary={result.slotSummary} />
                  <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                    <p className="text-xs text-white/30 uppercase tracking-widest mb-4">Slot Breakdown</p>
                    {result.slotSummary.map(slot => {
                      const slotOrders = result.results.filter(r => r.assignedSlot === slot.slotId)
                      return (
                        <div key={slot.slotId} className="mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-mono text-emerald-400">{slot.slotId}</span>
                            <span className="text-xs text-white/30">{slot.time}</span>
                            <span className="ml-auto text-xs text-white/20">{slot.used}/{slot.capacity}</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {slotOrders.map(o => (
                              <span key={o.orderId}
                                className={`text-xs px-2 py-1 rounded-lg border font-mono
                                  ${o.reallocated ? 'border-yellow-400/30 text-yellow-400 bg-yellow-400/5' : 'border-emerald-400/20 text-emerald-400 bg-emerald-400/5'}`}>
                                {o.orderId} {o.reallocated ? '↩' : ''}
                              </span>
                            ))}
                            {slotOrders.length === 0 && <span className="text-xs text-white/20">Empty</span>}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {tab === 'table' && (
                <div className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left px-5 py-3 text-xs text-white/30 uppercase tracking-widest font-normal">Order</th>
                        <th className="text-left px-5 py-3 text-xs text-white/30 uppercase tracking-widest font-normal">Priority</th>
                        <th className="text-left px-5 py-3 text-xs text-white/30 uppercase tracking-widest font-normal">Preferred</th>
                        <th className="text-left px-5 py-3 text-xs text-white/30 uppercase tracking-widest font-normal">Assigned</th>
                        <th className="text-left px-5 py-3 text-xs text-white/30 uppercase tracking-widest font-normal">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.results.map((r, i) => (
                        <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02] transition-all">
                          <td className="px-5 py-3 font-mono text-white/60">{r.orderId}</td>
                          <td className="px-5 py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${priorityConfig[r.priority]?.color} ${priorityConfig[r.priority]?.bg} ${priorityConfig[r.priority]?.border}`}>
                              {priorityLabel[r.priority]}
                            </span>
                          </td>
                          <td className="px-5 py-3 font-mono text-white/40">{r.preferredSlot}</td>
                          <td className="px-5 py-3 font-mono text-white/70">{r.assignedSlot || '—'}</td>
                          <td className="px-5 py-3">
                            {r.unassigned
                              ? <span className="text-xs px-2 py-0.5 rounded-full border border-red-400/30 text-red-400 bg-red-400/10">Unassigned</span>
                              : r.reallocated
                              ? <span className="text-xs px-2 py-0.5 rounded-full border border-yellow-400/30 text-yellow-400 bg-yellow-400/10">Reallocated ↩</span>
                              : <span className="text-xs px-2 py-0.5 rounded-full border border-emerald-400/30 text-emerald-400 bg-emerald-400/10">Assigned ✓</span>
                            }
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}