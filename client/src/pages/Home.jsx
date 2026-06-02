import { Link } from 'react-router-dom'

const modules = [
  {
    id: 'P01',
    title: 'Agentic Email Triage',
    desc: 'AI reads, prioritizes, and drafts actions for every email. Human approves.',
    path: '/email-triage',
    accent: 'cyan',
    tags: ['React', 'Groq AI', 'Node.js'],
    status: 'Live',
    featured: true,
  },
  {
    id: 'P02',
    title: 'OCR Document Engine',
    desc: 'Upload scanned PDFs, extract text, get instant executive summaries.',
    path: '/ocr-engine',
    accent: 'violet',
    tags: ['Tesseract', 'Ghostscript', 'React'],
    status: 'Live',
  },
  {
    id: 'P03',
    title: 'Product Catalog Generator',
    desc: 'From specs or image to SEO copy, Instagram captions, and LinkedIn posts.',
    path: '/product-catalog',
    accent: 'orange',
    tags: ['MERN', 'Groq AI'],
    status: 'Live',
  },
  {
    id: 'P04',
    title: 'Smart Support Desk',
    desc: 'AI chatbot handles L1 queries, scores severity, routes to human agents.',
    path: '/support-desk',
    accent: 'pink',
    tags: ['WebSockets', 'LLM', 'NLP'],
    status: 'Live',
  },
  {
    id: 'P05',
    title: 'Procurement Workflow',
    desc: 'Rule-based multi-tier expense approvals with RBAC and full audit trail.',
    path: '/procurement',
    accent: 'lime',
    tags: ['React', 'MongoDB', 'RBAC'],
    status: 'Live',
  },
  {
    id: 'P06',
    title: 'Smart Delivery Slot Allocator',
    desc: 'Priority-based order assignment with intelligent reallocation when slots are full.',
    path: '/delivery-slot',
    accent: 'emerald',
    tags: ['Node.js', 'Allocation Engine', 'Priority Queue'],
    status: 'Live',
  },
  {
    id: 'P07',
    title: 'Fraud Detection Dashboard',
    desc: 'Real-time transaction analysis with risk scoring and multi-rule anomaly flagging.',
    path: '/fraud-detection',
    accent: 'red',
    tags: ['Risk Scoring', 'Sliding Window', 'Node.js'],
    status: 'Live',
  },
  {
    id: 'P09',
    title: 'Smart Complaint Desk',
    desc: 'City complaint management with AI resolution suggestions and analytics.',
    path: '/complaint-desk',
    accent: 'indigo',
    tags: ['Groq AI', 'MongoDB', 'Analytics'],
    status: 'Live',
  },
  {
    id: 'P10',
    title: 'Log Anomaly Detection',
    desc: 'Sliding window log analysis with anomaly scoring and critical threat alerts.',
    path: '/log-anomaly',
    accent: 'rose',
    tags: ['Security', 'Anomaly Scoring', 'Node.js'],
    status: 'Live',
  },
]

const accentMap = {
  cyan:    { border: 'border-cyan-400/30',    text: 'text-cyan-400',    bg: 'bg-cyan-400/10'    },
  violet:  { border: 'border-violet-400/30',  text: 'text-violet-400',  bg: 'bg-violet-400/10'  },
  orange:  { border: 'border-orange-400/30',  text: 'text-orange-400',  bg: 'bg-orange-400/10'  },
  pink:    { border: 'border-pink-400/30',    text: 'text-pink-400',    bg: 'bg-pink-400/10'    },
  lime:    { border: 'border-lime-400/30',    text: 'text-lime-400',    bg: 'bg-lime-400/10'    },
  emerald: { border: 'border-emerald-400/30', text: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  red:     { border: 'border-red-400/30',     text: 'text-red-400',     bg: 'bg-red-400/10'     },
  indigo:  { border: 'border-indigo-400/30',  text: 'text-indigo-400',  bg: 'bg-indigo-400/10'  },
  rose:    { border: 'border-rose-400/30',    text: 'text-rose-400',    bg: 'bg-rose-400/10'    },
}

export default function Home() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-16">

      {/* Hero */}
      <div className="text-center mb-20">
        <div className="inline-flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-cyan-400 border border-cyan-400/20 rounded-full px-4 py-1.5 mb-6 bg-cyan-400/5">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          Track 2 · National Hackathon 2026
        </div>
        <h1 className="text-6xl font-black tracking-tight mb-4 bg-gradient-to-br from-white via-white to-white/30 bg-clip-text text-transparent">
          One Platform.<br />Nine AI Modules.
        </h1>
        <p className="text-white/40 text-lg max-w-xl mx-auto leading-relaxed">
          AXIOM eliminates operational drag across email, documents, products, support, and finance — powered by agentic AI.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-px border border-white/10 rounded-2xl overflow-hidden mb-16 bg-white/10">
        {[
          { num: '9', label: 'AI Modules' },
          { num: '3+', label: 'Action Types' },
          { num: '1', label: 'Unified Hub' },
          { num: '∞', label: 'Extensible' },
        ].map((s) => (
          <div key={s.label} className="bg-[#050810] py-6 text-center">
            <div className="text-3xl font-black text-cyan-400 tracking-tight">{s.num}</div>
            <div className="text-xs text-white/30 tracking-widest uppercase mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Module Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modules.map((mod) => {
          const a = accentMap[mod.accent]
          return (
            <Link
              key={mod.id}
              to={mod.path}
              className={`group relative rounded-2xl border bg-white/[0.03] backdrop-blur-sm p-6 transition-all duration-300 hover:-translate-y-1 hover:bg-white/[0.06] ${a.border}
                ${mod.featured ? 'md:col-span-2 lg:col-span-2' : ''}
              `}
            >
              {/* Top row */}
              <div className="flex items-center justify-between mb-4">
                <span className={`text-xs font-mono tracking-widest ${a.text}`}>{mod.id}</span>
                <span className={`text-[0.6rem] tracking-widest uppercase px-2.5 py-1 rounded-full border ${
                  mod.status === 'Build First'
                    ? `${a.border} ${a.text} ${a.bg}`
                    : 'border-white/10 text-white/20'
                }`}>
                  {mod.status}
                </span>
              </div>

              <h2 className="text-lg font-semibold text-white mb-2 leading-snug">{mod.title}</h2>
              <p className="text-sm text-white/40 leading-relaxed mb-5">{mod.desc}</p>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mb-4">
                {mod.tags.map((t) => (
                  <span key={t} className="text-[0.6rem] px-2 py-0.5 rounded border border-white/10 text-white/30 tracking-wide">
                    {t}
                  </span>
                ))}
              </div>

              {/* Arrow */}
              <span className={`text-sm transition-all duration-200 ${a.text} opacity-0 group-hover:opacity-100 group-hover:translate-x-1 inline-block`}>
                Open module →
              </span>
            </Link>
          )
        })}

        {/* Add module card */}
        <div className="rounded-2xl border border-dashed border-white/10 p-6 flex flex-col items-center justify-center gap-2 min-h-[200px] hover:border-white/20 hover:bg-white/[0.02] transition-all cursor-pointer">
          <span className="text-3xl text-white/10">+</span>
          <span className="text-xs text-white/20 tracking-widest uppercase">Add Module</span>
        </div>
      </div>
    </main>
  )
}