import React, { useState, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { analysisAPI } from '../services/api'
import toast from 'react-hot-toast'
import { 
  Upload, FileImage, FileVideo, X, Loader2, 
  AlertTriangle, Shield, Link as LinkIcon 
} from 'lucide-react'

const UploadPage = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [file, setFile] = useState(null)
  const [url, setUrl] = useState('')
  const [mode, setMode] = useState(searchParams.get('mode') || 'upload')
  const [description, setDescription] = useState('')
  const [reportingMode, setReportingMode] = useState('anonymous')
  const [loading, setLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.webp'],
      'video/*': ['.mp4', '.webm', '.mov'],
    },
    maxFiles: 1,
    disabled: mode === 'url',
  })

  const handleUpload = async () => {
    if (mode === 'upload' && !file) {
      toast.error('Please select a file to upload')
      return
    }

    if (mode === 'url' && !url) {
      toast.error('Please enter a URL to scan')
      return
    }

    setLoading(true)
    setUploadProgress(0)

    try {
      let response

      if (mode === 'upload') {
        const formData = new FormData()
        formData.append('file', file)
        formData.append('description', description)
        formData.append('reportingMode', reportingMode)

        response = await analysisAPI.upload(formData, (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setUploadProgress(progress)
        })
      } else {
        response = await analysisAPI.uploadUrl({
          url,
          description,
          reportingMode,
        })
      }

      toast.success('Analysis started!')
      navigate(`/analysis/${response.data.analysis._id}`)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed')
    } finally {
      setLoading(false)
    }
  }

  const removeFile = () => {
    setFile(null)
  }

  const getFileIcon = () => {
    if (!file) return null
    if (file.type.startsWith('video/')) return FileVideo
    return FileImage
  }

  const FileIcon = getFileIcon()

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gray-800/50 backdrop-blur-lg border-b border-gray-700/50 p-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-gray-400 hover:text-white flex items-center space-x-2"
          >
            <X className="w-5 h-5" />
            <span>Cancel</span>
          </button>
          <h1 className="text-xl font-semibold">Analyze Media</h1>
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-8">
        {/* Mode Selection */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex bg-gray-800 rounded-xl p-1">
            <button
              onClick={() => { setMode('upload'); setFile(null) }}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                mode === 'upload' 
                  ? 'bg-purple-600 text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Upload className="w-5 h-5 inline-block mr-2" />
              Upload File
            </button>
            <button
              onClick={() => { setMode('url'); setUrl('') }}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                mode === 'url' 
                  ? 'bg-purple-600 text-white' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <LinkIcon className="w-5 h-5 inline-block mr-2" />
              Scan URL
            </button>
          </div>
        </div>

        {/* Upload Area */}
        {mode === 'upload' ? (
          <div
            {...getRootProps()}
            className={`glass-card rounded-2xl p-12 text-center cursor-pointer transition-all ${
              isDragActive ? 'border-purple-500 bg-purple-500/10' : ''
            } ${file ? 'p-6' : ''}`}
          >
            <input {...getInputProps()} />
            
            {file ? (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="p-4 bg-purple-500/20 rounded-xl">
                    {FileIcon && <FileIcon className="w-8 h-8 text-purple-400" />}
                  </div>
                  <div className="text-left">
                    <p className="font-medium">{file.name}</p>
                    <p className="text-sm text-gray-400">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); removeFile() }}
                  className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            ) : (
              <>
                <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full flex items-center justify-center">
                  <Upload className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  {isDragActive ? 'Drop your file here' : 'Drag & drop your file'}
                </h3>
                <p className="text-gray-400 mb-4">
                  or click to browse from your device
                </p>
                <p className="text-sm text-gray-500">
                  Supported: Images (PNG, JPG, JPEG, WEBP) & Videos (MP4, WEBM, MOV)
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-8">
            <h3 className="text-lg font-semibold mb-4">Enter Public URL to Scan</h3>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="input-field mb-4"
            />
            <p className="text-sm text-gray-400">
              Enter a publicly accessible image URL. The system will analyze the image 
              for potential manipulation. No private data will be scraped.
            </p>
          </div>
        )}

        {/* Options */}
        <div className="mt-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add context about this file or concern..."
              className="input-field h-24 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Reporting Mode
            </label>
            <div className="grid md:grid-cols-2 gap-4">
              <button
                onClick={() => setReportingMode('anonymous')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  reportingMode === 'anonymous'
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Shield className={`w-6 h-6 ${reportingMode === 'anonymous' ? 'text-purple-400' : 'text-gray-400'}`} />
                  <div className="text-left">
                    <p className="font-medium">Anonymous</p>
                    <p className="text-sm text-gray-400">Your identity will be hidden</p>
                  </div>
                </div>
              </button>
              <button
                onClick={() => setReportingMode('confidential')}
                className={`p-4 rounded-xl border-2 transition-all ${
                  reportingMode === 'confidential'
                    ? 'border-purple-500 bg-purple-500/10'
                    : 'border-gray-700 hover:border-gray-600'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <AlertTriangle className={`w-6 h-6 ${reportingMode === 'confidential' ? 'text-yellow-400' : 'text-gray-400'}`} />
                  <div className="text-left">
                    <p className="font-medium">Confidential</p>
                    <p className="text-sm text-gray-400">Only ICC/admin can see</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        {loading && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-400">Uploading and analyzing...</span>
              <span className="text-sm text-purple-400">{uploadProgress}%</span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-600 to-pink-600 transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              ></div>
            </div>
          </div>
        )}

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          disabled={loading || (mode === 'upload' && !file) || (mode === 'url' && !url)}
          className="btn-primary w-full mt-8 flex items-center justify-center space-x-2 py-4 text-lg"
        >
          {loading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Shield className="w-6 h-6" />
              <span>Start Analysis</span>
            </>
          )}
        </button>

        {/* Disclaimer */}
        <div className="mt-6 p-4 bg-gray-800/50 rounded-xl">
          <p className="text-sm text-gray-400">
            <strong className="text-yellow-400">Note:</strong> This tool provides AI-based analysis 
            and should be used as a preliminary check. For legal proceedings, please consult with 
            appropriate authorities and follow proper chain of custody procedures.
          </p>
        </div>
      </main>
    </div>
  )
}

export default UploadPage
