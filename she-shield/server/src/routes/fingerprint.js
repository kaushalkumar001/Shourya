const express = require('express')
const router = express.Router()
const multer = require('multer')
const path = require('path')
const crypto = require('crypto')
const fs = require('fs')
const Fingerprint = require('../models/Fingerprint')
const { authenticate } = require('../middleware/auth')
const { callAIService } = require('../services/ai')

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads/fingerprints')
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const uniqueName = `fp-${Date.now()}-${crypto.randomBytes(8).toString('hex')}${path.extname(file.originalname)}`
    cb(null, uniqueName)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)
    if (extname && mimetype) cb(null, true)
    else cb(new Error('Invalid file type'), false)
  },
})

router.post('/upload', authenticate, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    const fileHash = crypto.createHash('sha256')
    const fileData = fs.readFileSync(req.file.path)
    fileHash.update(fileData)
    const hash = fileHash.digest('hex')

    const fingerprint = new Fingerprint({
      user: req.userId,
      originalFileName: req.file.originalname,
      filePath: req.file.path,
      fileHash: hash,
    })

    await fingerprint.save()

    await Fingerprint.findByIdAndUpdate(req.userId, {
      $push: { fingerprints: fingerprint._id },
    })

    res.status(201).json({
      message: 'Fingerprint registered',
      fingerprint,
    })
  } catch (error) {
    console.error('Fingerprint upload error:', error)
    res.status(500).json({ message: 'Failed to register fingerprint' })
  }
})

router.get('/list', authenticate, async (req, res) => {
  try {
    const fingerprints = await Fingerprint.find({ user: req.userId, isActive: true })
      .sort({ createdAt: -1 })

    res.json({ fingerprints })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch fingerprints' })
  }
})

router.post('/compare/:id', authenticate, async (req, res) => {
  try {
    const fingerprint = await Fingerprint.findById(req.params.id)
    
    if (!fingerprint) {
      return res.status(404).json({ message: 'Fingerprint not found' })
    }

    res.json({
      message: 'Comparison initiated',
      fingerprint,
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to compare' })
  }
})

router.delete('/:id', authenticate, async (req, res) => {
  try {
    await Fingerprint.findByIdAndUpdate(req.params.id, { isActive: false })
    
    res.json({ message: 'Fingerprint removed' })
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove fingerprint' })
  }
})

module.exports = router
