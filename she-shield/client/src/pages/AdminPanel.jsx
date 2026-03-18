import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { adminAPI } from '../services/api'
import toast from 'react-hot-toast'
import { 
  Shield, Users, FileText, AlertTriangle, Search,
  CheckCircle, XCircle, Clock, ChevronRight, Eye,
  Activity, TrendingUp, BarChart3, Settings
} from 'lucide-react'

const AdminPanel = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cases, setCases] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedCase, setSelectedCase] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [casesRes, statsRes] = await Promise.all([
        adminAPI.getAllCases(),
        adminAPI.getStats(),
      ])
      setCases(casesRes.data.cases || [])
      setStats(statsRes.data)
    } catch (error) {
      toast.error('Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (caseId, newStatus) => {
    try {
      await adminAPI.updateCaseStatus(caseId, newStatus, '')
      toast.success('Case status updated')
      fetchData()
      setSelectedCase(null)
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const filteredCases = cases.filter(c => {
    const matchesSearch = c.fileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.caseId?.toLowerCase().includes(searchTerm.toLowerCase())
    
    if (statusFilter === 'all') return matchesSearch
    return matchesSearch && c.status === statusFilter
  })

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-500/20 text-yellow-400',
      investigating: 'bg-blue-500/20 text-blue-400',
      resolved: 'bg-green-500/20 text-green-400',
      closed: 'bg-gray-500/20 text-gray-400',
    }
    return (
      <span className={`inline-flex px-3 py-1 rounded-full text-sm ${styles[status] || styles.pending}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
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
        
        <div className="text-xs font-semibold text-gray-500 uppercase mb-3 px-4">Admin Panel</div>
        <nav className="space-y-2">
          <Link to="/admin" className="flex items-center space-x-3 px-4 py-3 bg-purple-600/20 text-purple-400 rounded-xl">
            <BarChart3 className="w-5 h-5" />
            <span>Overview</span>
          </Link>
          <Link to="/dashboard" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl transition-colors">
            <Shield className="w-5 h-5" />
            <span>User Dashboard</span>
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-gray-400">Manage and monitor all cases</p>
        </header>

        {/* Stats */}
        {stats && (
          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-500/20 rounded-xl">
                  <FileText className="w-6 h-6 text-purple-400" />
                </div>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.totalCases}</div>
              <div className="text-gray-400 text-sm">Total Cases</div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-yellow-500/20 rounded-xl">
                  <Clock className="w-6 h-6 text-yellow-400" />
                </div>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.pendingCases}</div>
              <div className="text-gray-400 text-sm">Pending</div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-red-500/20 rounded-xl">
                  <AlertTriangle className="w-6 h-6 text-red-400" />
                </div>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.suspiciousDetected}</div>
              <div className="text-gray-400 text-sm">Suspicious Content</div>
            </div>

            <div className="glass-card rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-500/20 rounded-xl">
                  <CheckCircle className="w-6 h-6 text-green-400" />
                </div>
              </div>
              <div className="text-3xl font-bold mb-1">{stats.resolvedCases}</div>
              <div className="text-gray-400 text-sm">Resolved</div>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search cases..."
              className="input-field pl-12"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="investigating">Investigating</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        {/* Cases Table */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800/50">
                <tr>
                  <th className="text-left p-4 text-gray-400 font-medium">Case ID</th>
                  <th className="text-left p-4 text-gray-400 font-medium">File</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Reporter</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Analysis</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Status</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Date</th>
                  <th className="text-left p-4 text-gray-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((c) => (
                  <tr key={c._id} className="border-t border-gray-700/50 hover:bg-gray-800/30">
                    <td className="p-4 font-mono text-sm">{c.caseId || 'N/A'}</td>
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        {c.result?.isDeepfake ? (
                          <AlertTriangle className="w-5 h-5 text-red-400" />
                        ) : (
                          <CheckCircle className="w-5 h-5 text-green-400" />
                        )}
                        <span className="truncate max-w-[150px]">{c.fileName}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {c.isAnonymous ? (
                        <span className="text-gray-500">Anonymous</span>
                      ) : (
                        <span>{c.user?.name || 'Unknown'}</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={c.result?.authenticityScore >= 80 ? 'text-green-400' : 'text-red-400'}>
                        {c.result?.authenticityScore || 0}%
                      </span>
                    </td>
                    <td className="p-4">{getStatusBadge(c.status)}</td>
                    <td className="p-4 text-gray-400 text-sm">
                      {new Date(c.createdAt).toLocaleDateString('en-IN')}
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => setSelectedCase(c)}
                        className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <Eye className="w-5 h-5 text-gray-400" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Case Detail Modal */}
        {selectedCase && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="glass-card rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">Case Details</h2>
                <button
                  onClick={() => setSelectedCase(null)}
                  className="p-2 hover:bg-gray-700 rounded-lg"
                >
                  <XCircle className="w-6 h-6 text-gray-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-400 text-sm">Case ID</p>
                    <p className="font-mono">{selectedCase.caseId || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Status</p>
                    {getStatusBadge(selectedCase.status)}
                  </div>
                </div>

                <div>
                  <p className="text-gray-400 text-sm">File Name</p>
                  <p>{selectedCase.fileName}</p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm">Reporter</p>
                  {selectedCase.isAnonymous ? (
                    <p className="text-gray-500">Anonymous</p>
                  ) : (
                    <p>{selectedCase.user?.name} ({selectedCase.user?.email})</p>
                  )}
                </div>

                <div>
                  <p className="text-gray-400 text-sm">Description</p>
                  <p>{selectedCase.description || 'No description provided'}</p>
                </div>

                <div>
                  <p className="text-gray-400 text-sm">Analysis Result</p>
                  <div className="bg-gray-800/50 rounded-lg p-4 mt-2">
                    <div className="flex items-center justify-between mb-2">
                      <span>Authenticity Score</span>
                      <span className={selectedCase.result?.authenticityScore >= 80 ? 'text-green-400' : 'text-red-400'}>
                        {selectedCase.result?.authenticityScore || 0}%
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {selectedCase.result?.isDeepfake ? (
                        <>
                          <AlertTriangle className="w-5 h-5 text-red-400" />
                          <span className="text-red-400">Manipulation Detected</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-5 h-5 text-green-400" />
                          <span className="text-green-400">Appears Authentic</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-gray-400 text-sm">Update Status</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {['pending', 'investigating', 'resolved', 'closed'].map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusUpdate(selectedCase._id, status)}
                        className={`px-4 py-2 rounded-lg text-sm ${
                          selectedCase.status === status
                            ? 'bg-purple-600 text-white'
                            : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                        }`}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default AdminPanel
