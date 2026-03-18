import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { analysisAPI } from '../services/api'
import toast from 'react-hot-toast'
import fileDownload from 'js-file-download'
import { 
  ArrowLeft, Shield, AlertTriangle, CheckCircle, 
  Download, Share2, FileText, Clock, Hash, 
  Eye, Heart, Phone, ExternalLink, Loader2,
  Activity, Zap
} from 'lucide-react'

const AnalysisResult = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [analysis, setAnalysis] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    fetchAnalysis()
  }, [id])

  const fetchAnalysis = async () => {
    try {
      const response = await analysisAPI.getById(id)
      setAnalysis(response.data.analysis)
    } catch (error) {
      toast.error('Failed to load analysis')
      navigate('/dashboard')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadReport = async () => {
    setDownloading(true)
    try {
      const response = await analysisAPI.downloadReport(id)
      fileDownload(response.data, `analysis-report-${id}.pdf`)
      toast.success('Report downloaded')
    } catch (error) {
      toast.error('Failed to download report')
    } finally {
      setDownloading(false)
    }
  }

  const getScoreColor = (score) => {
    if (score >= 80) return 'from-green-500 to-emerald-500'
    if (score >= 50) return 'from-yellow-500 to-orange-500'
    return 'from-red-500 to-pink-500'
  }

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Likely Authentic'
    if (score >= 50) return 'Needs Review'
    return 'Likely Manipulated'
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 mx-auto animate-spin text-purple-500 mb-4" />
          <p className="text-gray-400">Analyzing your media...</p>
        </div>
      </div>
    )
  }

  if (!analysis) return null

  const authenticityScore = analysis.result?.authenticityScore || 0
  const isDeepfake = analysis.result?.isDeepfake || false

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-lg border-b border-gray-700/50 p-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-400 hover:text-white flex items-center space-x-2"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Dashboard</span>
          </button>
          <button
            onClick={handleDownloadReport}
            disabled={downloading}
            className="btn-secondary flex items-center space-x-2"
          >
            {downloading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Download className="w-5 h-5" />
            )}
            <span>Download Report</span>
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-8">
        {/* Main Result Card */}
        <div className={`glass-card rounded-3xl p-8 mb-8 ${
          isDeepfake ? 'border-red-500/30 bg-red-900/10' : 'border-green-500/30 bg-green-900/10'
        }`}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">
                {isDeepfake ? 'Manipulation Detected' : 'Content Appears Authentic'}
              </h1>
              <p className="text-gray-400">
                {analysis.fileName} • {new Date(analysis.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
            <div className={`p-4 rounded-2xl ${
              isDeepfake ? 'bg-red-500/20' : 'bg-green-500/20'
            }`}>
              {isDeepfake ? (
                <AlertTriangle className="w-12 h-12 text-red-400" />
              ) : (
                <CheckCircle className="w-12 h-12 text-green-400" />
              )}
            </div>
          </div>

          {/* Score Display */}
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <svg className="w-48 h-48 transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  className="text-gray-700"
                />
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="url(#gradient)"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${(authenticityScore / 100) * 553} 553`}
                  className="transition-all duration-1000"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" className={`${getScoreColor(authenticityScore).split(' ')[0].replace('from-', '')}`} />
                    <stop offset="100%" className={`${getScoreColor(authenticityScore).split(' ')[1].replace('to-', '')}`} />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-5xl font-bold bg-gradient-to-r ${getScoreColor(authenticityScore)} bg-clip-text text-transparent`}>
                  {authenticityScore}
                </span>
                <span className="text-gray-400 text-sm">Authenticity Score</span>
              </div>
            </div>
            <div className={`mt-4 inline-flex items-center space-x-2 px-4 py-2 rounded-full ${
              isDeepfake ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
            }`}>
              {isDeepfake ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
              <span className="font-medium">{getScoreLabel(authenticityScore)}</span>
            </div>
          </div>

          {/* Technical Details */}
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gray-800/50 rounded-xl p-5">
              <h3 className="font-semibold mb-4 flex items-center space-x-2">
                <Activity className="w-5 h-5 text-purple-400" />
                <span>Analysis Metrics</span>
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-400">CNN Confidence</span>
                  <span className="font-medium">{analysis.result?.cnnConfidence?.toFixed(1) || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Face Consistency</span>
                  <span className="font-medium">{analysis.result?.faceConsistency?.toFixed(1) || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">GAN Fingerprint</span>
                  <span className="font-medium">{analysis.result?.ganFingerprintScore?.toFixed(1) || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Metadata Valid</span>
                  <span className={`font-medium ${analysis.result?.metadataValid ? 'text-green-400' : 'text-red-400'}`}>
                    {analysis.result?.metadataValid ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gray-800/50 rounded-xl p-5">
              <h3 className="font-semibold mb-4 flex items-center space-x-2">
                <Hash className="w-5 h-5 text-purple-400" />
                <span>Evidence Hash</span>
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-400 text-sm mb-1">SHA-256 Hash</p>
                  <p className="text-xs font-mono bg-gray-900 p-2 rounded break-all">
                    {analysis.fileHash || 'Not available'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Case ID</p>
                  <p className="font-mono">{analysis.caseId || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Timestamp</p>
                  <p className="flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span>{new Date(analysis.createdAt).toLocaleString('en-IN')}</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <button
            onClick={() => navigate('/upload')}
            className="glass-card rounded-2xl p-6 flex items-center space-x-4 hover:scale-[1.02] transition-transform"
          >
            <div className="p-4 bg-purple-500/20 rounded-xl">
              <Zap className="w-8 h-8 text-purple-400" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold mb-1">Analyze Another</h3>
              <p className="text-sm text-gray-400">Upload more media for analysis</p>
            </div>
          </button>

          <button
            onClick={handleDownloadReport}
            className="glass-card rounded-2xl p-6 flex items-center space-x-4 hover:scale-[1.02] transition-transform"
          >
            <div className="p-4 bg-pink-500/20 rounded-xl">
              <FileText className="w-8 h-8 text-pink-400" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold mb-1">Legal Report</h3>
              <p className="text-sm text-gray-400">Download PDF for legal purposes</p>
            </div>
          </button>
        </div>

        {/* Support Resources */}
        {isDeepfake && (
          <div className="glass-card rounded-2xl p-6 bg-gradient-to-r from-red-900/30 to-orange-900/30 border-red-500/30">
            <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
              <Heart className="w-5 h-5 text-red-400" />
              <span>Support Resources</span>
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <a
                href="tel:1091"
                className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-xl hover:bg-gray-700/50 transition-colors"
              >
                <Phone className="w-6 h-6 text-green-400" />
                <div>
                  <p className="font-medium">Women Helpline</p>
                  <p className="text-sm text-gray-400">1091 (24/7)</p>
                </div>
              </a>
              <a
                href="https://cybercrime.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-xl hover:bg-gray-700/50 transition-colors"
              >
                <Shield className="w-6 h-6 text-cyan-400" />
                <div>
                  <p className="font-medium">Cybercrime Portal</p>
                  <p className="text-sm text-gray-400">Report Online</p>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </a>
              <a
                href="https://ncrb.gov.in/en/crime-in-india-table-addtional-table-and-chapter-contents"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-xl hover:bg-gray-700/50 transition-colors"
              >
                <FileText className="w-6 h-6 text-yellow-400" />
                <div>
                  <p className="font-medium">Legal Aid</p>
                  <p className="text-sm text-gray-400">Know Your Rights</p>
                </div>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </a>
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-8 p-4 bg-gray-800/50 rounded-xl">
          <p className="text-sm text-gray-400">
            <strong className="text-yellow-400">Disclaimer:</strong> This analysis is AI-based 
            and intended as a preliminary check only. For legal proceedings, please consult 
            with law enforcement and follow proper evidence handling procedures.
          </p>
        </div>
      </main>
    </div>
  )
}

export default AnalysisResult
