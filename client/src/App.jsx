import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import EmailTriage from './pages/EmailTriage'
import OCREngine from './pages/OCREngine'
import ProductCatalog from './pages/ProductCatalog'
import SupportDesk from './pages/SupportDesk'
import Procurement from './pages/Procurement'
import DeliverySlot from './pages/DeliverySlot'
import FraudDetection from './pages/FraudDetection'
import ComplaintDesk from './pages/ComplaintDesk'
import LogAnomalyDetection from './pages/LogAnomalyDetection'

export default function App() {
  return (
    <div className="min-h-screen bg-[#050810] text-white">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/email-triage" element={<EmailTriage />} />
        <Route path="/ocr-engine" element={<OCREngine />} />
        <Route path="/product-catalog" element={<ProductCatalog />} />
        <Route path="/support-desk" element={<SupportDesk />} />
        <Route path="/procurement" element={<Procurement />} />
        <Route path="/delivery-slot" element={<DeliverySlot />} />
        <Route path="/fraud-detection" element={<FraudDetection />} />
        <Route path="/complaint-desk" element={<ComplaintDesk />} />
        <Route path="/log-anomaly" element={<LogAnomalyDetection />} />
      </Routes>
    </div>
  )
}