import { useState } from 'react'
import axios from 'axios'

const severityConfig = {
  'Normal':         { color: 'text-green-400',  bg: 'bg-green-400/10',  border: 'border-green-400/30'  },
  'Suspicious':     { color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/30' },
  'High Risk':      { color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/30' },
  'Critical Threat':{ color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/30'    },
}

export default function LogAnomalyDetection() {
  const [mode, setMode]       = useState('sample')
  const [logs, setLogs]       = useState('')
  const [result, setResult]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)
  const [selected, setSelected] = useState(null)

  const analyze = async () => {
    setLoading(true)
    setError(null)
    setResult(null)
    setSelected(null)
    try {
      let logsData
      if (mode === 'sample') {
        const sample = await axios.get('http://localhost:5001/api/logs/sample')
        logsData = sample.data.logs
      } else {
        logsData = JSON.parse(logs)
      }
      const res = await axios.post('http://localhost:5001/api/logs/analyze', { logs: logsData })
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid JSON or analysis failed')
    }
    setLoading(false)
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-6">
        <div className="text-xs text-rose-400 tracking-widest uppercase mb-1">P — 10</div>
        <h1 className="text-2xl font-bold text-white">Log Anomaly Detection</h1>
        <p className="text-sm text-white/40 mt-0.5">Sliding window analysis with anomaly scoring and threat detection</p>
      </div>

      <div className="grid grid-cols-12 gap-6">

        {/* Left */}
        <div className="col-span-4 space-y-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 space-y-3">
            <p className="text-xs text-white/30 uppercase tracking-widest">Input Mode</p>
            <div className="flex gap-2">
              {['sample','custom'].map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className={`flex-1 py-2 rounded-xl border text-xs capitalize transition-all
                    ${mode === m ? 'border-rose-400/40 text-rose-400 bg-rose-400/10' : 'border-white/10 text-white/30 hover:text-white/50'}`}>
                  {m === 'sample' ? '⚡ Sample Logs' : '{ } Custom JSON'}
                </button>
              ))}
            </div>

            {mode === 'sample' && (
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-xs text-white/30 space-y-1">
                <p>Sample includes 3 users:</p>
                <p className="text-red-400">U101 — brute force + multi-IP</p>
                <p className="text-yellow-400">U102 — resource scanning</p>
                <p className="text-green-400">U103 — normal activity</p>
              </div>
            )}

            {mode === 'custom' && (
              <textarea
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white/70 font-mono outline-none focus:border-rose-400/40 resize-none"
                rows={12}
                placeholder={`[\n  {\n    "userId": "U101",\n    "ipAddress": "192.168.1.1",\n    "eventType": "LOGIN",\n    "resourceId": "-",\n    "statusCode": "FAILED",\n    "timestamp": "2026-01-01T10:00:00"\n  }\n]`}
                value={logs}
                onChange={e => setLogs(e.target.value)}
              />
            )}

            <button onClick={analyze} disabled={loading}
              className="w-full py-3 rounded-xl bg-rose-400/10 border border-rose-400/30 text-rose-400 font-medium text-sm hover:bg-rose-400/20 transition-all disabled:opacity-50">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-3 h-3 border border-rose-400/30 border-t-rose-400 rounded-full animate-spin" />
                  Analyzing...
                </span>
              ) : '🔍 Run Anomaly Detection'}
            </button>

            {error && <div className="p-3 rounded-xl border border-red-400/20 bg-red-400/[0.03] text-red-400 text-xs">❌ {error}</div>}
          </div>

          {/* Scoring legend */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
            <p className="text-xs text-white/30 uppercase tracking-widest mb-3">Anomaly Score Formula</p>
            <div className="space-y-2 text-xs font-mono text-white/40">
              <p><span className="text-rose-400">Score</span> =</p>
              <p className="pl-3">failed_attempts × 3</p>
              <p className="pl-3">+ unique_resources × 2</p>
              <p className="pl-3">+ distinct_ips × 4</p>
            </div>
            <div className="mt-4 space-y-1.5">
              {[
                { range: '0–10',  label: 'Normal',          ...severityConfig['Normal']          },
                { range: '11–20', label: 'Suspicious',      ...severityConfig['Suspicious']      },
                { range: '21–30', label: 'High Risk',       ...severityConfig['High Risk']       },
                { range: '31+',   label: 'Critical Threat', ...severityConfig['Critical Threat'] },
              ].map(s => (
                <div key={s.label} className="flex items-center gap-2">
                  <span className={`text-[0.6rem] px-2 py-0.5 rounded-full border ${s.color} ${s.bg} ${s.border}`}>{s.label}</span>
                  <span className="text-xs text-white/20 font-mono">{s.range}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right */}
        <div className="col-span-8 space-y-4">
          {!result && !loading && (
            <div className="h-96 rounded-2xl border border-dashed border-white/10 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl mb-3">🛡</div>
                <p className="text-white/30 text-sm">Run analysis to detect anomalies in logs</p>
              </div>
            </div>
          )}

          {loading && (
            <div className="h-96 rounded-2xl border border-rose-400/20 bg-rose-400/[0.03] flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-rose-400/30 border-t-rose-400 rounded-full animate-spin mx-auto mb-4" />
                <p className="text-rose-400 text-sm">Running sliding window analysis...</p>
              </div>
            </div>
          )}

          {result && (
            <>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Total Users', val: result.total,   color: 'text-white'      },
                  { label: 'Flagged',     val: result.flagged, color: 'text-rose-400'   },
                  { label: 'Critical',    val: result.critical,color: 'text-red-400'    },
                ].map(s => (
                  <div key={s.label} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-center">
                    <div className={`text-2xl font-black ${s.color}`}>{s.val}</div>
                    <div className="text-xs text-white/30 mt-1">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-12 gap-4">
                {/* User list */}
                <div className="col-span-5 rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
                  <div className="px-4 py-3 border-b border-white/10">
                    <p className="text-xs text-white/30 uppercase tracking-widest">Users</p>
                  </div>
                  {result.results.map(r => (
                    <div key={r.userId} onClick={() => setSelected(r)}
                      className={`p-4 border-b border-white/5 cursor-pointer transition-all hover:bg-white/[0.03]
                        ${selected?.userId === r.userId ? 'bg-white/[0.05] border-l-2 border-l-rose-400' : ''}`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-mono text-white/70">{r.userId}</span>
                        <span className={`text-[0.6rem] px-2 py-0.5 rounded-full border ${severityConfig[r.severity]?.color} ${severityConfig[r.severity]?.bg} ${severityConfig[r.severity]?.border}`}>
                          {r.severity}
                        </span>
                      </div>
                      <div className="flex gap-3 text-xs text-white/30">
                        <span>{r.totalLogs} logs</span>
                        <span>Score: {r.score}</span>
                      </div>
                      {r.flagged && (
                        <div className="mt-1.5 h-1 rounded-full bg-white/5">
                          <div className="h-full rounded-full bg-rose-400 transition-all" style={{ width: `${Math.min(r.score * 2, 100)}%` }} />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Detail */}
                <div className="col-span-7 rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
                  {!selected ? (
                    <div className="h-full flex items-center justify-center text-white/20 text-sm">Select a user to inspect</div>
                  ) : (
                    <div className="p-5 space-y-4 overflow-y-auto max-h-[500px]">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{selected.userId}</h3>
                          <p className="text-xs text-white/30">{selected.totalLogs} log entries</p>
                        </div>
                        <div className="text-right">
                          <div className={`text-2xl font-black ${severityConfig[selected.severity]?.color}`}>{selected.score}</div>
                          <div className="text-xs text-white/30">anomaly score</div>
                        </div>
                      </div>

                      <span className={`text-xs px-3 py-1 rounded-full border font-medium ${severityConfig[selected.severity]?.color} ${severityConfig[selected.severity]?.bg} ${severityConfig[selected.severity]?.border}`}>
                        {selected.severity}
                      </span>

                      <div className="grid grid-cols-3 gap-2 text-center">
                        {[
                          { label: 'Failed Logins',     val: selected.failedAttempts  },
                          { label: 'Unique Resources',  val: selected.uniqueResources },
                          { label: 'Distinct IPs',      val: selected.distinctIPs     },
                        ].map(s => (
                          <div key={s.label} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                            <div className="text-lg font-bold text-white">{s.val}</div>
                            <div className="text-[0.6rem] text-white/30 mt-0.5">{s.label}</div>
                          </div>
                        ))}
                      </div>

                      {selected.reasons.length > 0 && (
                        <div className="rounded-xl border border-rose-400/20 bg-rose-400/[0.03] p-4 space-y-2">
                          <p className="text-xs text-rose-400 uppercase tracking-widest">Anomaly Reasons</p>
                          {selected.reasons.map((r, i) => (
                            <div key={i} className="flex gap-2 text-xs text-white/60">
                              <span className="text-rose-400">⚠</span>{r}
                            </div>
                          ))}
                        </div>
                      )}

                      <div>
                        <p className="text-xs text-white/30 uppercase tracking-widest mb-2">Log Entries</p>
                        <div className="space-y-1.5">
                          {selected.logs.map((log, i) => (
                            <div key={i} className={`flex items-center gap-2 text-xs p-2 rounded-lg border
                              ${log.statusCode === 'FAILED' ? 'border-red-400/10 bg-red-400/[0.03]' : 'border-white/5 bg-white/[0.02]'}`}>
                              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${log.statusCode === 'FAILED' ? 'bg-red-400' : 'bg-green-400'}`} />
                              <span className="text-white/30 w-14">{log.eventType}</span>
                              <span className="text-white/40 flex-1 font-mono">{log.ipAddress}</span>
                              <span className={log.statusCode === 'FAILED' ? 'text-red-400' : 'text-green-400'}>{log.statusCode}</span>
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