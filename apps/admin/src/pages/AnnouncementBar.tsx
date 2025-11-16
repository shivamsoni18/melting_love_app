import { useState, useEffect } from 'react'
import axios from 'axios'
import { authService } from '../utils/auth'
import { getApiUrl } from '../utils/config'

export default function AnnouncementBarManagement() {
  const [settings, setSettings] = useState({
    text: '🔥 Black Friday Sale 🔥',
    isEnabled: true,
    backgroundColor: '#000000',
    textColor: '#ffffff',
    animationSpeed: 20
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Fetch current settings
  const fetchSettings = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${getApiUrl()}/announcement-bar`)
      setSettings(response.data)
    } catch (error) {
      console.error('Error fetching announcement bar settings:', error)
      alert('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!settings.text.trim()) {
      alert('Please enter announcement text')
      return
    }

    try {
      setSaving(true)
      const headers = authService.getAuthHeaders()
      await axios.put(`${getApiUrl()}/announcement-bar`, settings, { headers })
      alert('✅ Announcement bar updated successfully!')
    } catch (error) {
      console.error('Error updating announcement bar:', error)
      alert(`Failed to update: ${error.response?.data?.error || error.message}`)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to reset to default settings?')) {
      return
    }

    try {
      setSaving(true)
      const headers = authService.getAuthHeaders()
      const response = await axios.post(`${getApiUrl()}/announcement-bar/reset`, {}, { headers })
      setSettings(response.data)
      alert('✅ Reset to default settings!')
    } catch (error) {
      console.error('Error resetting announcement bar:', error)
      alert(`Failed to reset: ${error.response?.data?.error || error.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Announcement Bar Settings</h1>
        <p className="text-gray-600 mt-2">
          Manage the announcement strip that appears at the top of your website
        </p>
      </div>

      {loading ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-500">Loading settings...</p>
        </div>
      ) : (
        <>
          {/* Preview */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4">Preview</h2>
            {settings.isEnabled ? (
              <div 
                className="relative overflow-hidden rounded-lg"
                style={{ backgroundColor: settings.backgroundColor }}
              >
                <div className="py-3 px-4">
                  <div className="animate-marquee whitespace-nowrap inline-block">
                    {[...Array(8)].map((_, i) => (
                      <span
                        key={i}
                        className="font-semibold text-sm md:text-base mx-8"
                        style={{ color: settings.textColor }}
                      >
                        {settings.text}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-gray-100 rounded-lg p-8 text-center text-gray-500">
                Announcement bar is currently disabled
              </div>
            )}
          </div>

          {/* Settings Form */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4">Settings</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Enable/Disable */}
              <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                <input
                  type="checkbox"
                  name="isEnabled"
                  id="isEnabled"
                  checked={settings.isEnabled}
                  onChange={handleChange}
                  className="w-5 h-5 text-black focus:ring-black border-gray-300 rounded"
                />
                <label htmlFor="isEnabled" className="font-medium cursor-pointer flex-1">
                  Enable Announcement Bar
                </label>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  settings.isEnabled 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {settings.isEnabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              {/* Announcement Text */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Announcement Text *
                </label>
                <input
                  type="text"
                  name="text"
                  value={settings.text}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                  placeholder="e.g., 🔥 Black Friday Sale 🔥"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Tip: Use emojis to make your announcement more eye-catching! 
                </p>
              </div>

              {/* Colors */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Background Color */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Background Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      name="backgroundColor"
                      value={settings.backgroundColor}
                      onChange={handleChange}
                      className="w-16 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      name="backgroundColor"
                      value={settings.backgroundColor}
                      onChange={handleChange}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black font-mono text-sm"
                      placeholder="#000000"
                    />
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setSettings(prev => ({ ...prev, backgroundColor: '#000000' }))}
                      className="px-3 py-1 text-xs bg-black text-white rounded hover:bg-gray-800"
                    >
                      Black
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings(prev => ({ ...prev, backgroundColor: '#c97676' }))}
                      className="px-3 py-1 text-xs text-white rounded hover:opacity-80"
                      style={{ backgroundColor: '#c97676' }}
                    >
                      Rose
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings(prev => ({ ...prev, backgroundColor: '#b8a78f' }))}
                      className="px-3 py-1 text-xs text-white rounded hover:opacity-80"
                      style={{ backgroundColor: '#b8a78f' }}
                    >
                      Gold
                    </button>
                  </div>
                </div>

                {/* Text Color */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Text Color
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      name="textColor"
                      value={settings.textColor}
                      onChange={handleChange}
                      className="w-16 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      name="textColor"
                      value={settings.textColor}
                      onChange={handleChange}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black font-mono text-sm"
                      placeholder="#ffffff"
                    />
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => setSettings(prev => ({ ...prev, textColor: '#ffffff' }))}
                      className="px-3 py-1 text-xs bg-white text-black border border-gray-300 rounded hover:bg-gray-50"
                    >
                      White
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings(prev => ({ ...prev, textColor: '#000000' }))}
                      className="px-3 py-1 text-xs bg-black text-white rounded hover:bg-gray-800"
                    >
                      Black
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings(prev => ({ ...prev, textColor: '#fbbf24' }))}
                      className="px-3 py-1 text-xs rounded hover:opacity-80"
                      style={{ backgroundColor: '#fbbf24', color: '#000' }}
                    >
                      Yellow
                    </button>
                  </div>
                </div>
              </div>

              {/* Animation Speed */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Animation Speed: {settings.animationSpeed}s
                </label>
                <input
                  type="range"
                  name="animationSpeed"
                  value={settings.animationSpeed}
                  onChange={handleChange}
                  min="5"
                  max="60"
                  step="5"
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Fast (5s)</span>
                  <span>Medium (20s)</span>
                  <span>Slow (60s)</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-black text-white px-6 py-3 rounded-lg hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-semibold"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={saving}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition font-semibold"
                >
                  Reset to Default
                </button>
              </div>
            </form>
          </div>

          {/* Tips */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
            <h3 className="font-semibold text-blue-900 mb-2">💡 Tips</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Use emojis to make your announcement more eye-catching</li>
              <li>• Keep text short and impactful (3-7 words work best)</li>
              <li>• Ensure good contrast between background and text colors</li>
              <li>• Test on mobile devices to ensure readability</li>
              <li>• Update regularly to keep content fresh</li>
            </ul>
          </div>
        </>
      )}
    </div>
  )
}

