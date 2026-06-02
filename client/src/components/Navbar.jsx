import { Link, useLocation } from 'react-router-dom'

const modules = [
  { name: 'Email Triage', path: '/email-triage' },
  { name: 'OCR Engine', path: '/ocr-engine' },
  { name: 'Product Catalog', path: '/product-catalog' },
  { name: 'Support Desk', path: '/support-desk' },
  { name: 'Procurement', path: '/procurement' },
  { name: 'Delivery Slot', path: '/delivery-slot' },
  { name: 'Fraud Detection', path: '/fraud-detection' },
  { name: 'Complaint Desk',  path: '/complaint-desk'  },
  { name: 'Log Anomaly',     path: '/log-anomaly'     },
]

export default function Navbar() {
  const location = useLocation()

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 backdrop-blur-xl bg-[#050810]/70">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex flex-col">
          <span className="font-black text-xl tracking-[0.2em] bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">
            AXIOM
          </span>
          <span className="text-[0.5rem] tracking-[0.3em] text-white/30 uppercase">
            Agentic Intelligence Toolkit
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {modules.map((mod) => (
            <Link
              key={mod.path}
              to={mod.path}
              className={`px-3 py-1.5 rounded-lg text-xs tracking-wide transition-all duration-200
                ${location.pathname === mod.path
                  ? 'bg-white/10 text-white border border-white/20'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                }`}
            >
              {mod.name}
            </Link>
          ))}
        </div>

        <div className="text-[0.65rem] px-3 py-1.5 rounded-full border border-cyan-400/30 text-cyan-400 tracking-widest">
          Hackathon 2026
        </div>
      </div>
    </nav>
  )
}