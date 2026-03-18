const express = require('express')
const router = express.Router()
const Analysis = require('../models/Analysis')
const Case = require('../models/Case')
const { authenticate, authorize } = require('../middleware/auth')

router.use(authenticate)
router.use(authorize('admin'))

router.get('/cases', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query

    const query = {}
    if (status) query.status = status

    const cases = await Case.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate('user', 'name email college')
      .populate('analysis')

    const total = await Case.countDocuments(query)

    res.json({
      cases,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch cases' })
  }
})

router.get('/cases/:id', async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id)
      .populate('user', 'name email phone college')
      .populate('analysis')

    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' })
    }

    res.json({ case: caseItem })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch case' })
  }
})

router.put('/cases/:id', async (req, res) => {
  try {
    const { status, notes, resolution } = req.body

    const caseItem = await Case.findByIdAndUpdate(
      req.params.id,
      { 
        ...(status && { status }),
        ...(notes && { notes }),
        ...(resolution && { resolution }),
      },
      { new: true }
    ).populate('user', 'name email')

    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' })
    }

    res.json({
      message: 'Case updated',
      case: caseItem,
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to update case' })
  }
})

router.get('/stats', async (req, res) => {
  try {
    const totalCases = await Case.countDocuments()
    const pendingCases = await Case.countDocuments({ status: 'pending' })
    const investigatingCases = await Case.countDocuments({ status: 'investigating' })
    const resolvedCases = await Case.countDocuments({ status: 'resolved' })

    const analyses = await Analysis.find({ status: 'completed' })
    const suspiciousDetected = analyses.filter(a => a.result?.isDeepfake).length

    res.json({
      totalCases,
      pendingCases,
      investigatingCases,
      resolvedCases,
      suspiciousDetected,
      recentCases: await Case.find().sort({ createdAt: -1 }).limit(5),
    })
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats' })
  }
})

module.exports = router
