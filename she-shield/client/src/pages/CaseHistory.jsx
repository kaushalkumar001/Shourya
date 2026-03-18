import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { analysisAPI } from '../services/api'
import toast from 'react-hot-toast'
import { 
  FileText, Search, Filter, Download, Eye,
  AlertTriangle, CheckCircle, Clock, ChevronRight,
  Shield
} from 'lucide-react'

const CaseHistory = () => {
  const navigate = useNavigate()
  const [analyses, setAnalyses] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      const response = await analysisAPI.getHistory()
      setAnalyses(response.data.analyses || [])
    } catch (error) {
      toast.error('Failed to load history')
    } finally {
      setLoading(false)
    }
  }

  const filteredAnalyses = analyses.filter(analysis => {
    const matchesSearch = analysis.fileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      analysis.caseId?.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (filter === 'all') return matchesSearch
    if (filter === 'suspicious') return matchesSearch && analysis.result?.isDeepfake
    if (filter === 'authentic') return matchesSearch && !analysis.result?.isDeepfake
    
    return matchesSearch
  })

  const getStatusBadge = (analysis) => {
    if (analysis.result?.isDeepfake) {
      return (
        <span className="inline-flex items-center space-x-1 px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>Suspicious</span>
        </span>
      )
    }
    return (
      <span className="inline-flex items-center space-x-1 px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm">
        <CheckCircle className="w-4 h-4" />
        <span>Authentic</span>
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-gray-800/50 backdrop-blur-lg border-r border-gray-700/50 p-4">
        <div className="flex items-center space-x-3 mb-8 px-2">
          <Shield className="w-10 h-10 text-purple-500 shield-glow" />
          <span className="text-xl font-bold">SHE-SHIELD</span>
        </div>
        
        <nav className="space-y-2">
          <Link to="/dashboard" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl transition-colors">
            <Eye className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link to="/upload" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl transition-colors">
            <FileText className="w-5 h-5" />
            <span>Analyze Media</span>
          </Link>
          <Link to="/cases" className="flex items-center space-x-3 px-4 py-3 bg-purple-600/20 text-purple-400 rounded-xl">
            <FileText className="w-5 h-5" />
            <span>My Cases</span>
          </Link>
          <Link to="/support" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl transition-colors">
            <Shield className="w-5 h-5" />
            <span>Support</span>
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Cases</h1>
          <p className="text-gray-400">View all your analysis history and reports</p>
        </header>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by filename or case ID..."
              className="input-field pl-12"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="input-field w-auto"
            >
              <option value="all">All Results</option>
              <option value="suspicious">Suspicious</option>
              <option value="authentic">Authentic</option>
            </select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
          </div>
        ) : filteredAnalyses.length > 0 ? (
          <div className="space-y-3">
            {filteredAnalyses.map((analysis) => (
              <div
                key={analysis._id}
                className="glass-card rounded-xl p-5 flex items-center justify-between hover:bg-gray-800/50 transition-all cursor-pointer group"
                onClick={() => navigate(`/analysis/${analysis._id}`)}
              >
                <div className="flex items-center space-x-5">
                  <div className={`p-3 rounded-xl ${
                    analysis.result?.isDeepfake ? 'bg-red-500/20' : 'bg-green-500/20'
                  }`}>
                    {analysis.result?.isDeepfake ? (
                      <AlertTriangle className="w-6 h-6 text-red-400" />
                    ) : (
                      <CheckCircle className="w-6 h-6 text-green-400" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-lg">{analysis.fileName}</p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="text-sm text-gray-400">
                        Case ID: {analysis.caseId || 'N/A'}
                      </span>
                      <span className="text-sm text-gray-500">•</span>
                      <span className="text-sm text-gray-400 flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{new Date(analysis.createdAt).toLocaleDateString('en-IN')}</span>
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  {getStatusBadge(analysis)}
                  <div className={`text-2xl font-bold ${
                    (analysis.result?.authenticityScore || 0) >= 80 ? 'text-green-400' :
                    (analysis.result?.authenticityScore || 0) >= 50 ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {analysis.result?.authenticityScore || 0}%
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-12 text-center">
            <FileText className="w-16 h-16 mx-auto text-gray-600 mb-4" />
            <p className="text-xl text-gray-400 mb-2">No cases found</p>
            <p className="text-gray-500 mb-6">
              {searchTerm || filter !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Start by analyzing your first media file'
              }
            </p>
            <Link to="/upload" className="btn-primary inline-flex items-center space-x-2">
              <FileText className="w-5 h-5" />
              <span>Analyze Media</span>
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}

export default CaseHistory
