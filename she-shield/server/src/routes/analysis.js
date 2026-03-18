const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const crypto = require('crypto')
const fs = require('fs')
const { v4: uuidv4 } = require('uuid')
const Analysis = require('../models/Analysis')
const { authenticate } = require('../middleware/auth')
const { uploadToS3, downloadFromS3 } = require('../services/s3')
const { callAIService } = require('../services/ai')

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads')
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${path.extname(file.originalname)}`
    cb(null, uniqueName)
  },
})

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|mp4|webm|mov/
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
  const mimetype = allowedTypes.test(file.mimetype)
  
  if (extname && mimetype) {
    cb(null, true)
  } else {
    cb(new Error('Invalid file type'), false)
  }
}

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter,
})

router.post('/upload', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    const { description, reportingMode } = req.body
    
    const fileHash = crypto.createHash('sha256')
    const fileData = fs.readFileSync(req.file.path)
    fileHash.update(fileData)
    const hash = fileHash.digest('hex')

    const caseId = `CASE-${Date.now()}-${uuidv4().slice(0, 8).toUpperCase()}`

    const analysis = new Analysis({
      user: req.userId,
      caseId,
      fileName: req.file.originalname,
      originalFileName: req.file.originalname,
      fileType: req.file.mimetype.startsWith('video/') ? 'video' : 'image',
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      filePath: req.file.path,
      fileHash: hash,
      description,
      reportingMode,
      isAnonymous: reportingMode === 'anonymous',
      status: 'processing',
    })

    await analysis.save()

    try {
      const aiResult = await callAIService(req.file.path, analysis._id.toString())
      
      analysis.result = aiResult
      analysis.status = 'completed'
    } catch (aiError) {
      console.error('AI service error:', aiError)
      analysis.status = 'failed'
      analysis.result = {
        authenticityScore: 50,
        isDeepfake: null,
        confidence: 0,
        error: aiError.message,
      }
    }

    await analysis.save()

    res.status(201).json({
      message: 'Analysis completed',
      analysis,
    })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ message: 'Upload failed' })
  }
})

router.post('/upload-url', authenticate, async (req, res) => {
  try {
    const { url, description, reportingMode } = req.body
    
    if (!url) {
      return res.status(400).json({ message: 'URL is required' })
    }

    const caseId = `CASE-${Date.now()}-${uuidv4().slice(0, 8).toUpperCase()}`

    const analysis = new Analysis({
      user: req.userId,
      caseId,
      fileName: url.split('/').pop() || 'url-scan',
      fileType: 'image',
      url,
      description,
      reportingMode,
      isAnonymous: reportingMode === 'anonymous',
      status: 'processing',
    })

    await analysis.save()

    try {
      const aiResult = await callAIService(url, analysis._id.toString(), true)
      analysis.result = aiResult
      analysis.status = 'completed'
    } catch (aiError) {
      console.error('AI service error:', aiError)
      analysis.status = 'failed'
    }

    await analysis.save()

    res.status(201).json({
      message: 'Analysis completed',
      analysis,
    })
  } catch (error) {
    console.error('URL scan error:', error)
    res.status(500).json({ message: 'URL scan failed' })
  }
})

router.get('/history', authenticate, async (req, res) => {
  try {
    const analyses = await Analysis.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate('user', 'name email')

    res.json({ analyses })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch history' })
  }
})

router.get('/:id', authenticate, async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id)
      .populate('user', 'name email')

    if (!analysis) {
      return res.status(404).json({ message: 'Analysis not found' })
    }

    if (analysis.user && analysis.user._id.toString() !== req.userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' })
    }

    res.json({ analysis })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch analysis' })
  }
})

router.get('/:id/report', authenticate, async (req, res) => {
  try {
    const analysis = await Analysis.findById(req.params.id)
    
    if (!analysis) {
      return res.status(404).json({ message: 'Analysis not found' })
    }

    const PDFDocument = require('pdfkit')
    const doc = new PDFDocument()

    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', `attachment; filename=analysis-report-${analysis._id}.pdf`)

    doc.pipe(res)

    doc.fontSize(24).text('SHE-SHIELD Analysis Report', { align: 'center' })
    doc.moveDown()
    doc.fontSize(12).text(`Report Date: ${new Date().toLocaleString()}`)
    doc.text(`Case ID: ${analysis.caseId || 'N/A'}`)
    doc.moveDown()
    doc.fontSize(16).text('File Information')
    doc.fontSize(12).text(`File Name: ${analysis.fileName}`)
    doc.text(`File Type: ${analysis.fileType}`)
    doc.text(`File Size: ${(analysis.fileSize / 1024 / 1024).toFixed(2)} MB`)
    doc.text(`SHA-256 Hash: ${analysis.fileHash}`)
    doc.moveDown()
    
    if (analysis.result) {
      doc.fontSize(16).text('Analysis Results')
      doc.fontSize(12).text(`Authenticity Score: ${analysis.result.authenticityScore}%`)
      doc.text(`Assessment: ${analysis.result.isDeepfake ? 'Likely Manipulated' : 'Likely Authentic'}`)
      doc.text(`Confidence: ${analysis.result.confidence}%`)
      
      if (analysis.result.cnnConfidence) {
        doc.moveDown()
        doc.text('Technical Details')
        doc.text(`CNN Confidence: ${analysis.result.cnnConfidence}%`)
        doc.text(`Face Consistency: ${analysis.result.faceConsistency}%`)
        doc.text(`GAN Fingerprint Score: ${analysis.result.ganFingerprintScore}%`)
        doc.text(`Metadata Valid: ${analysis.result.metadataValid ? 'Yes' : 'No'}`)
      }
    }

    doc.moveDown()
    doc.fontSize(10).text('This report is generated by SHE-SHIELD AI Media Protection Platform.', { align: 'center' })
    doc.text('For legal purposes, please consult with appropriate authorities.', { align: 'center' })

    doc.end()
  } catch (error) {
    console.error('Report generation error:', error)
    res.status(500).json({ message: 'Failed to generate report' })
  }
})

module.exports = router
