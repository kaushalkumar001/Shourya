import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { fingerprintAPI } from '../services/api'
import toast from 'react-hot-toast'
import { 
  Shield, User, Fingerprint, Upload, Trash2, 
  CheckCircle, AlertTriangle, Image, Loader2,
  Key, Lock, Mail, Phone, Building2
} from 'lucide-react'

const Profile = () => {
  const { user, updateUser } = useAuth()
  const [searchParams] = useSearchParams()
  const activeTab = searchParams.get('tab') || 'profile'
  
  const [fingerprints, setFingerprints] = useState([])
  const [loading, setLoading] = useState(false)
  const [file, setFile] = useState(null)

  const handleFingerprintUpload = async () => {
    if (!file) {
      toast.error('Please select an image to upload')
      return
    }

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('image', file)
      
      await fingerprintAPI.upload(formData)
      toast.success('Image fingerprint registered!')
      setFile(null)
      fetchFingerprints()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload')
    } finally {
      setLoading(false)
    }
  }

  const fetchFingerprints = async () => {
    try {
      const response = await fingerprintAPI.getAll()
      setFingerprints(response.data.fingerprints || [])
    } catch (error) {
      console.error('Failed to fetch fingerprints')
    }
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
            <Shield className="w-5 h-5" />
            <span>Dashboard</span>
          </Link>
          <Link to="/profile?tab=profile" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
            activeTab === 'profile' ? 'bg-purple-600/20 text-purple-400' : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
          }`}>
            <User className="w-5 h-5" />
            <span>Profile</span>
          </Link>
          <Link to="/profile?tab=fingerprint" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
            activeTab === 'fingerprint' ? 'bg-purple-600/20 text-purple-400' : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
          }`}>
            <Fingerprint className="w-5 h-5" />
            <span>Digital Fingerprint</span>
          </Link>
          <Link to="/profile?tab=security" className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors ${
            activeTab === 'security' ? 'bg-purple-600/20 text-purple-400' : 'text-gray-400 hover:bg-gray-700/50 hover:text-white'
          }`}>
            <Lock className="w-5 h-5" />
            <span>Security</span>
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="ml-64 p-8">
        {activeTab === 'profile' && (
          <>
            <header className="mb-8">
              <h1 className="text-3xl font-bold mb-2">My Profile</h1>
              <p className="text-gray-400">Manage your account information</p>
            </header>

            <div className="max-w-2xl">
              <div className="glass-card rounded-2xl p-8 mb-8">
                <div className="flex items-center space-x-6 mb-8">
                  <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-4xl font-bold text-white">
                      {user?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{user?.name}</h2>
                    <p className="text-gray-400">{user?.email}</p>
                    <span className="inline-block mt-2 px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-sm">
                      {user?.role === 'admin' ? 'Administrator' : 'Student'}
                    </span>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-400">Email</p>
                      <p>{user?.email}</p>
                    </div>
                  </div>
                  {user?.phone && (
                    <div className="flex items-center space-x-4">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-400">Phone</p>
                        <p>{user.phone}</p>
                      </div>
                    </div>
                  )}
                  {user?.college && (
                    <div className="flex items-center space-x-4">
                      <Building2 className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-400">College</p>
                        <p>{user.college}</p>
                      </div>
                    </div>
                  )}
                  {user?.studentId && (
                    <div className="flex items-center space-x-4">
                      <Key className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-400">Student ID</p>
                        <p className="font-mono">{user.studentId}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'fingerprint' && (
          <>
            <header className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Digital Fingerprint</h1>
              <p className="text-gray-400">Protect your original images with perceptual hashing</p>
            </header>

            <div className="max-w-3xl">
              {/* Info Card */}
              <div className="glass-card rounded-2xl p-6 mb-8 bg-gradient-to-r from-emerald-900/30 to-cyan-900/30 border-emerald-500/30">
                <div className="flex items-start space-x-4">
                  <Fingerprint className="w-8 h-8 text-emerald-400 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-2">How it works</h3>
                    <p className="text-gray-400 text-sm">
                      Upload your original images to create a digital fingerprint. When you scan 
                      any suspicious content, we'll check if it matches your protected images. 
                      This helps detect unauthorized use of your photos even if they've been 
                      slightly modified.
                    </p>
                  </div>
                </div>
              </div>

              {/* Upload Section */}
              <div className="glass-card rounded-2xl p-8 mb-8">
                <h3 className="text-lg font-semibold mb-4">Register New Image</h3>
                <div className="border-2 border-dashed border-gray-700 rounded-xl p-8 text-center mb-4">
                  {file ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <Image className="w-10 h-10 text-purple-400" />
                        <div className="text-left">
                          <p className="font-medium">{file.name}</p>
                          <p className="text-sm text-gray-400">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setFile(null)}
                        className="p-2 hover:bg-gray-700 rounded-lg"
                      >
                        <Trash2 className="w-5 h-5 text-red-400" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 mx-auto text-gray-600 mb-4" />
                      <p className="text-gray-400 mb-2">
                        Drag & drop or click to select
                      </p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFile(e.target.files[0])}
                        className="hidden"
                        id="fingerprint-upload"
                      />
                      <label
                        htmlFor="fingerprint-upload"
                        className="btn-secondary inline-block cursor-pointer"
                      >
                        Select Image
                      </label>
                    </>
                  )}
                </div>
                <button
                  onClick={handleFingerprintUpload}
                  disabled={!file || loading}
                  className="btn-primary w-full flex items-center justify-center"
                >
                  {loading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <Fingerprint className="w-5 h-5 mr-2" />
                      Register Fingerprint
                    </>
                  )}
                </button>
              </div>

              {/* Fingerprints List */}
              <div className="glass-card rounded-2xl p-8">
                <h3 className="text-lg font-semibold mb-4">Protected Images</h3>
                {fingerprints.length > 0 ? (
                  <div className="space-y-3">
                    {fingerprints.map((fp) => (
                      <div
                        key={fp._id}
                        className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl"
                      >
                        <div className="flex items-center space-x-4">
                          <Image className="w-8 h-8 text-emerald-400" />
                          <div>
                            <p className="font-medium">{fp.originalFileName}</p>
                            <p className="text-sm text-gray-400">
                              Registered: {new Date(fp.createdAt).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                        </div>
                        <CheckCircle className="w-5 h-5 text-green-400" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Fingerprint className="w-12 h-12 mx-auto text-gray-600 mb-4" />
                    <p className="text-gray-400">No images registered yet</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}

        {activeTab === 'security' && (
          <>
            <header className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Security</h1>
              <p className="text-gray-400">Manage your account security settings</p>
            </header>

            <div className="max-w-2xl">
              <div className="glass-card rounded-2xl p-8">
                <h3 className="text-lg font-semibold mb-6">Security Options</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl">
                    <div className="flex items-center space-x-4">
                      <Lock className="w-6 h-6 text-purple-400" />
                      <div>
                        <p className="font-medium">Change Password</p>
                        <p className="text-sm text-gray-400">Update your account password</p>
                      </div>
                    </div>
                    <button className="btn-secondary text-sm py-2">
                      Update
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl">
                    <div className="flex items-center space-x-4">
                      <Key className="w-6 h-6 text-cyan-400" />
                      <div>
                        <p className="font-medium">Two-Factor Authentication</p>
                        <p className="text-sm text-gray-400">Add an extra layer of security</p>
                      </div>
                    </div>
                    <button className="btn-secondary text-sm py-2">
                      Enable
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-800/50 rounded-xl">
                    <div className="flex items-center space-x-4">
                      <Shield className="w-6 h-6 text-emerald-400" />
                      <div>
                        <p className="font-medium">Active Sessions</p>
                        <p className="text-sm text-gray-400">Manage your logged in devices</p>
                      </div>
                    </div>
                    <button className="btn-secondary text-sm py-2">
                      View
                    </button>
                  </div>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-8 mt-8 border-red-500/30 bg-red-900/10">
                <h3 className="text-lg font-semibold mb-4 text-red-400">Danger Zone</h3>
                <p className="text-gray-400 text-sm mb-4">
                  Once you delete your account, there is no going back. Please be certain.
                </p>
                <button className="px-6 py-3 bg-red-600/20 border border-red-600/50 text-red-400 rounded-xl hover:bg-red-600/30 transition-colors">
                  Delete Account
                </button>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default Profile
