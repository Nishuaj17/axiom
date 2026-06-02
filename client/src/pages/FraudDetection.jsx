import { useState } from 'react'
import axios from 'axios'

const severityConfig = {
  'Safe':          { color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/30'  },
  'Suspicious':    { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  'High Risk':     { color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/30' },
  'Fraud Alert':   { color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/30'    },
}

export default function FraudDetection() {
  const [transactions, setTransactions] = useState('')
  const [result, setResult]             = useState(null)
  const [loading, setLoading]           = useState(false)
  const [error, setError]               = useState(null)
  const [selected, setSelected]         = useState(null)
  const [mode, setMode]                 = useState('sample')

  const loadSample = async () => {
    const res = await axios.get('http://localhost:5001/api/fraud/sample')
    setTransactions(JSON.stringify(res.data.transactions, null, 2))
  }

  const analyze = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    setSelected(null)
    try {
      let txs
      if (mode === 'sample') {
        const sample = await axios.get('http://localhost:5001/api/fraud/sample')
        txs = sample.data.transactions
      } else {
        txs = JSON.parse(transactions)
      }
      const res = await axios.post('http://localhost:5001/api/fraud/analyze', { transactions: txs })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid JSON or analysis failed')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-6">
        <div className="text-xs text-red-400 tracking-widest uppercase mb-1">P — 07</div>
        <h1 className="text-2xl font-bold text-white">Fraud Detection Dashboard</h1>
        <p className="text-sm text-white/40 mt-0.5">Real-time transaction analysis with risk scoring and anomaly flagging</p>
      </div>

      <div className="grid grid-cols-12 gap-6">

        {/* Left */}
        <div className="col-span-4 space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 space-y-3">
            <p className="text-xs text-white/30 uppercase tracking-widest">Input Mode</p>
            <div className="flex gap-2">
              {['sample', 'custom'].map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className={`flex-1 py-2 rounded-xl border text-xs capitalize transition-all
                    ${mode === m ? 'border-red-400/40 text-red-400 bg-red-400/10' : 'border-white/10 text-white/30 hover:text-white/50'}`}>
                  {m === 'sample' ? '⚡ Sample Data' : '{ } Custom JSON'}
                </button>
              ))}
            </div>

            {mode === 'custom' && (
              <textarea
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white/70 font-mono outline-none focus:border-red-400/40 resize-none"
                rows={12}
                placeholder={`[\n  {\n    "accountId": "A1",\n    "amount": 55000,\n    "timestamp": "2026-01-01T10:00:00",\n    "city": "Delhi",\n    "transactionType": "DEBIT"\n  }\n]`}
                value={transactions}
                onChange={e => setTransactions(e.target.value)}
              />
            )}

            {mode === 'sample' && (
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs text-white/30 space-y-1">
                <p>Sample includes 4 accounts:</p>
                <p className="text-red-400">ACC001 — multi-city fraud pattern</p>
                <p className="text-yellow-400">ACC002 — rapid transactions</p>
                <p className="text-orange-400">ACC003 — high value amounts</p>
                <p className="text-green-400">ACC004 — normal activity</p>
              </div>
            )}

            <button onClick={analyze} disabled={loading}
              className="w-full py-3 rounded-xl bg-red-400/10 border border-red-400/30 text-red-400 font-medium text-sm hover:bg-red-400/20 transition-all disabled:opacity-50">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3 h-3 border border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                  Analyzing...
                </span>
              ) : '🔍 Run Fraud Analysis'}
            </button>

            {error && <div className="p-3 rounded-xl border border-red-400/20 bg-red-400/[0.03] text-red-400 text-xs">❌ {error}</div>}
          </div>
        </div>

        {/* Right */}
        <div className="col-span-8 space-y-4">
          {!result && !loading && (
            <div className="h-96 rounded-2xl border border-dashed border-white/10 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-3">🔍</div>
                <p className="text-white/30 text-sm">Run analysis to detect suspicious accounts</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="h-96 rounded-2xl border border-red-400/20 bg-red-400/[0.03] flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-red-400 text-sm">Analyzing transaction patterns...</p>
              </div>
            </div>
          )}

          {result && (
            <>
              {/* Stats */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Total Accounts', val: result.total,   color: 'text-white'      },
                  { label: 'Flagged',         val: result.flagged, color: 'text-red-400'    },
                  { label: 'Critical',        val: result.critical,color: 'text-orange-400' },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-center">
                    <div className={`text-2xl font-black ${s.color}`}>{s.val}</div>
                    <div className="text-xs text-white/30 mt-1">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-12 gap-4">
                {/* Account list */}
                <div className="col-span-5 rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
                  <div className="px-4 py-3 border-b border-white/10">
                    <p className="text-xs text-white/30 uppercase tracking-widest">Accounts</p>
                  </div>
                  {result.results.map(r => (
                    <div key={r.accountId} onClick={() => setSelected(r)}
                      className={`p-4 border-b border-white/5 cursor-pointer transition-all hover:bg-white/[0.03]
                        ${selected?.accountId === r.accountId ? 'bg-white/[0.05] border-l-2 border-l-red-400' : ''}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-mono text-white/70">{r.accountId}</span>
                        <span className={`text-[0.6rem] px-2 py-0.5 rounded-full border ${severityConfig[r.severity]?.color} ${severityConfig[r.severity]?.bg} ${severityConfig[r.severity]?.border}`}>
                          {r.severity}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-white/30">
                        <span>{r.totalTransactions} txns</span>
                        <span>Score: {r.score}</span>
                      </div>
                      {r.flagged && (
                        <div className="mt-1.5 h-1 rounded-full bg-white/5">
                          <div className="h-full rounded-full bg-red-400" style={{ width: `${Math.min(r.score, 100)}%` }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Detail */}
                <div className="col-span-7 rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
                  {!selected ? (
                    <div className="h-full flex items-center justify-center text-white/20 text-sm">
                      Select an account to view details
                    </div>
                  ) : (
                    <div className="p-5 space-y-4 overflow-y-auto max-h-[500px]">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{selected.accountId}</h3>
                          <p className="text-xs text-white/30">{selected.totalTransactions} transactions · ₹{selected.totalAmount.toLocaleString()} total</p>
                        </div>
                        <div className="text-right">
                          <div className={`text-2xl font-black ${severityConfig[selected.severity]?.color}`}>{selected.score}</div>
                          <div className="text-xs text-white/30">risk score</div>
                        </div>
                      </div>

                      <span className={`text-xs px-3 py-1 rounded-full border font-medium ${severityConfig[selected.severity]?.color} ${severityConfig[selected.severity]?.bg} ${severityConfig[selected.severity]?.border}`}>
                        {selected.severity}
                      </span>

                      {selected.reasons.length > 0 && (
                        <div className="rounded-xl border border-red-400/20 bg-red-400/[0.03] p-4 space-y-2">
                          <p className="text-xs text-red-400 uppercase tracking-widest">Fraud Reasons</p>
                          {selected.reasons.map((r, i) => (
                            <div key={i} className="flex gap-2 text-xs text-white/60">
                              <span className="text-red-400">⚠</span>{r}
                            </div>
                          ))}
                        </div>
                      )}

                      <div>
                        <p className="text-xs text-white/30 uppercase tracking-widest mb-2">Transactions</p>
                        <div className="space-y-1.5">
                          {selected.transactions.map((tx, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs p-2 rounded-lg bg-white/[0.02] border border-white/5">
                              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${tx.transactionType === 'DEBIT' ? 'bg-red-400' : 'bg-green-400'}`} />
                              <span className="text-white/50 flex-1">{tx.city}</span>
                              <span className="text-white/30">{new Date(tx.timestamp).toLocaleTimeString()}</span>
                              <span className="text-white/60 font-mono">₹{tx.amount.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}