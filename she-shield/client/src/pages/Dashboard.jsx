import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { analysisAPI } from '../services/api'
import toast from 'react-hot-toast'
import { 
  Shield, Upload, FileText, Clock, CheckCircle, 
  AlertTriangle, Search, Fingerprint, Heart, Phone,
  ChevronRight, Activity, TrendingUp 
} from 'lucide-react'

const Dashboard = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalAnalyses: 0,
    suspiciousDetected: 0,
    casesReported: 0,
    protectedImages: 0,
  })
  const [recentAnalyses, setRecentAnalyses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [historyRes] = await Promise.all([
        analysisAPI.getHistory(),
      ])
      const analyses = historyRes.data.analyses || []
      setRecentAnalyses(analyses.slice(0, 5))
      setStats({
        totalAnalyses: analyses.length,
        suspiciousDetected: analyses.filter(a => a.result?.isDeepfake === true).length,
        casesReported: analyses.filter(a => a.caseId).length,
        protectedImages: 0,
      })
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    {
      icon: Upload,
      title: 'Upload & Analyze',
      description: 'Upload image or video for deepfake detection',
      link: '/upload',
      color: 'from-purple-600 to-pink-600',
    },
    {
      icon: Search,
      title: 'Scan URL',
      description: 'Scan a public URL for potential misuse',
      link: '/upload?mode=url',
      color: 'from-cyan-600 to-blue-600',
    },
    {
      icon: Fingerprint,
      title: 'Digital Fingerprint',
      description: 'Protect your original images',
      link: '/profile?tab=fingerprint',
      color: 'from-emerald-600 to-teal-600',
    },
  ]

  const getAuthenticityColor = (score) => {
    if (score >= 80) return 'text-green-400'
    if (score >= 50) return 'text-yellow-400'
    return 'text-red-400'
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
          <Link to="/dashboard" className="flex items-center space-x-3 px-4 py-3 bg-purple-600/20 text-purple-400 rounded-xl">
            <Activity className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link to="/upload" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl transition-colors">
            <Upload className="w-5 h-5" />
            <span>Analyze Media</span>
          </Link>
          <Link to="/cases" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl transition-colors">
            <FileText className="w-5 h-5" />
            <span>My Cases</span>
          </Link>
          <Link to="/support" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl transition-colors">
            <Heart className="w-5 h-5" />
            <span>Support</span>
          </Link>
          {user?.role === 'admin' && (
            <Link to="/admin" className="flex items-center space-x-3 px-4 py-3 text-gray-400 hover:bg-gray-700/50 hover:text-white rounded-xl transition-colors">
              <Shield className="w-5 h-5" />
              <span>Admin Panel</span>
            </Link>
          )}
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <div className="glass-card rounded-xl p-4 mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                <span className="text-white font-semibold">{user?.name?.charAt(0) || 'U'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user?.name}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            </div>
          </div>
          <button
            onClick={logout}
            className="w-full py-3 text-gray-400 hover:text-white transition-colors"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="text-gray-400">Here's an overview of your protection status</p>
        </header>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-500/20 rounded-xl">
                <FileText className="w-6 h-6 text-purple-400" />
              </div>
              <TrendingUp className="w-5 h-5 text-green-400" />
            </div>
            <div className="text-3xl font-bold mb-1">{stats.totalAnalyses}</div>
            <div className="text-gray-400 text-sm">Total Analyses</div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-red-500/20 rounded-xl">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1 text-red-400">{stats.suspiciousDetected}</div>
            <div className="text-gray-400 text-sm">Suspicious Detected</div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-500/20 rounded-xl">
                <FileText className="w-6 h-6 text-yellow-400" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{stats.casesReported}</div>
            <div className="text-gray-400 text-sm">Cases Reported</div>
          </div>

          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-emerald-500/20 rounded-xl">
                <Shield className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
            <div className="text-3xl font-bold mb-1">{stats.protectedImages}</div>
            <div className="text-gray-400 text-sm">Protected Images</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className="glass-card rounded-2xl p-6 hover:scale-[1.02] transition-transform group"
              >
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${action.color} mb-4`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold mb-2 group-hover:text-purple-400 transition-colors">
                  {action.title}
                </h3>
                <p className="text-gray-400 text-sm">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* Emergency Support */}
        <div className="glass-card rounded-2xl p-6 bg-gradient-to-r from-red-900/30 to-orange-900/30 border-red-500/30 mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-2">Need Immediate Help?</h3>
              <p className="text-gray-400 text-sm">Access emergency contacts and support resources</p>
            </div>
            <Link to="/support" className="btn-primary flex items-center space-x-2">
              <Phone className="w-5 h-5" />
              <span>Get Help</span>
            </Link>
          </div>
        </div>

        {/* Recent Analyses */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Recent Analyses</h2>
            <Link to="/cases" className="text-purple-400 hover:text-purple-300 flex items-center space-x-1">
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          
          {loading ? (
            <div className="glass-card rounded-2xl p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500 mx-auto"></div>
              <p className="text-gray-400 mt-4">Loading...</p>
            </div>
          ) : recentAnalyses.length > 0 ? (
            <div className="space-y-3">
              {recentAnalyses.map((analysis) => (
                <div
                  key={analysis._id}
                  className="glass-card rounded-xl p-4 flex items-center justify-between hover:bg-gray-800/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/analysis/${analysis._id}`)}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-xl ${
                      analysis.result?.isDeepfake 
                        ? 'bg-red-500/20' 
                        : 'bg-green-500/20'
                    }`}>
                      {analysis.result?.isDeepfake ? (
                        <AlertTriangle className="w-5 h-5 text-red-400" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{analysis.fileName}</p>
                      <p className="text-sm text-gray-400">
                        {new Date(analysis.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${getAuthenticityColor(analysis.result?.authenticityScore || 0)}`}>
                      {analysis.result?.authenticityScore || 0}%
                    </p>
                    <p className="text-sm text-gray-400">Authenticity</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card rounded-2xl p-8 text-center">
              <FileText className="w-12 h-12 mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400 mb-4">No analyses yet</p>
              <Link to="/upload" className="btn-primary inline-flex items-center space-x-2">
                <Upload className="w-5 h-5" />
                <span>Start Your First Analysis</span>
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default Dashboard
