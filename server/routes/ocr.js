const express = require('express');
const router = express.Router();
const multer = require('multer');
const Tesseract = require('tesseract.js');
const Groq = require('groq-sdk');
const path = require('path');
const fs = require('fs');
const { execSync } = require('child_process');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../uploads')),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
})

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/tiff', 'application/pdf']
    allowed.includes(file.mimetype) ? cb(null, true) : cb(new Error('Only images and PDFs allowed'))
  },
})

const convertPdfToImage = (pdfPath) => {
  const outputPath = pdfPath.replace('.pdf', '-page1.png')
  try {
    execSync(`/opt/homebrew/bin/gs -dNOPAUSE -dBATCH -sDEVICE=png16m -r300 -dFirstPage=1 -dLastPage=1 -sOutputFile="${outputPath}" "${pdfPath}"`, { stdio: 'pipe' })
    console.log('GS done, file exists:', fs.existsSync(outputPath))
    return outputPath
  } catch (err) {
    console.error('GS failed:', err.message)
    return null
  }
}

router.post('/process', upload.single('document'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' })

  let filePath = req.file.path
  const isPdf = req.file.mimetype === 'application/pdf'
  let convertedPath = null

  try {
    // convert PDF to image if needed
    if (isPdf) {
      convertedPath = convertPdfToImage(filePath)
      if (!convertedPath || !fs.existsSync(convertedPath)) {
        return res.status(422).json({
          error: 'PDF conversion failed. Please upload a PNG or JPG image instead — PDF support requires Ghostscript or ImageMagick installed on your system.'
        })
      }
      filePath = convertedPath
    }

    // OCR
    const { data: { text } } = await Tesseract.recognize(filePath, 'eng', {
      logger: m => console.log(m.status, Math.round((m.progress || 0) * 100) + '%')
    })

    if (!text || text.trim().length < 10) {
      return res.status(422).json({ error: 'Could not extract text. Try a clearer image.' })
    }

    // AI analysis
    const prompt = `You are a document analysis expert. Analyze the following extracted text from a scanned document and respond ONLY with a JSON object, no markdown, no explanation.

Extracted Text:
${text.slice(0, 3000)}

Respond with this exact JSON structure:
{
  "summary": "one paragraph executive summary of the document",
  "entities": {
    "dates": ["list of important dates found"],
    "amounts": ["list of monetary amounts or numbers found"],
    "names": ["list of people or organization names found"],
    "keywords": ["list of 5 important keywords"]
  },
  "documentType": "what type of document this appears to be"
}`

    const result = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    })

    const raw = result.choices[0].message.content
    const cleaned = raw.replace(/```json|```/g, '').trim()
    const parsed = JSON.parse(cleaned)

    const fileUrl = `/uploads/${req.file.filename}`
    res.json({ fileUrl, rawText: text, ...parsed })

  } catch (err) {
    console.error('OCR Error:', err)
    res.status(500).json({ error: 'Document processing failed: ' + err.message })
  }
})

module.exports = router;