import { useState, useRef } from 'react';
import { User, Phone, Home, UserCheck, Palette, Upload, Eye, Settings, LogOut } from 'lucide-react';
import { useAuth } from '@getmocha/users-service/react';
import { useNavigate } from 'react-router';
import { useSociety } from '@/react-app/context/SocietyContext';
import TopHeader from '@/react-app/components/TopHeader';
import BottomNavigation from '@/react-app/components/BottomNavigation';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { user, societySettings, updateUser, updateSocietySettings } = useSociety();
  const [isEditing, setIsEditing] = useState(false);
  const [showThemeEditor, setShowThemeEditor] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    house_number: user?.house_number || '',
    role: user?.role || 'tenant',
  });

  const [themeData, setThemeData] = useState({
    background_image: societySettings?.background_image || '',
    background_blur: societySettings?.background_blur || 5,
    background_dim: societySettings?.background_dim || 30,
  });

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      await updateUser(formData);
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTheme = async () => {
    try {
      setLoading(true);
      await updateSocietySettings(themeData);
      setShowThemeEditor(false);
    } catch (error) {
      console.error('Failed to update theme:', error);
      alert('Failed to update theme. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // In a real app, you'd upload this to a cloud storage service
      // For now, we'll use a placeholder URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setThemeData(prev => ({
          ...prev,
          background_image: e.target?.result as string
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pb-20">
        <TopHeader title="Profile & Settings" />
        
        <div className="px-4 py-6 space-y-6">
          {/* Profile Card */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-green-600 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-white" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
                <p className="text-gray-600">{societySettings?.society_name}</p>
                <p className="text-sm text-gray-500">{user?.house_number}</p>
              </div>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Settings className="w-5 h-5" />
              </button>
            </div>

            {isEditing && (
              <div className="space-y-4 border-t border-gray-200 pt-6">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {/* House Number */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    House/Flat Number
                  </label>
                  <div className="relative">
                    <Home className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={formData.house_number}
                      onChange={(e) => setFormData(prev => ({ ...prev, house_number: e.target.value }))}
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Role
                  </label>
                  <div className="relative">
                    <UserCheck className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value as 'tenant' | 'owner' }))}
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none bg-white"
                    >
                      <option value="tenant">Tenant</option>
                      <option value="owner">Owner</option>
                    </select>
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={handleSaveProfile}
                    disabled={loading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white py-3 px-4 rounded-xl font-medium transition-colors"
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 px-4 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Theme Customization */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Palette className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Theme Customization</h3>
                  <p className="text-sm text-gray-600">Customize your society background</p>
                </div>
              </div>
              <button
                onClick={() => setShowThemeEditor(!showThemeEditor)}
                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
              >
                <Eye className="w-5 h-5" />
              </button>
            </div>

            {showThemeEditor && (
              <div className="space-y-4 border-t border-gray-200 pt-6">
                {/* Background Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Society Background Photo
                  </label>
                  <div className="flex space-x-3">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 flex items-center justify-center space-x-2 py-3 px-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-400 transition-colors"
                    >
                      <Upload className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-600">Upload Photo</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </div>
                  {themeData.background_image && (
                    <div className="mt-3">
                      <img
                        src={themeData.background_image}
                        alt="Background preview"
                        className="w-full h-32 object-cover rounded-lg"
                      />
                    </div>
                  )}
                </div>

                {/* Blur Settings */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Background Blur: {themeData.background_blur}px
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    value={themeData.background_blur}
                    onChange={(e) => setThemeData(prev => ({ ...prev, background_blur: parseInt(e.target.value) }))}
                    className="w-full"
                  />
                </div>

                {/* Dim Settings */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Background Dimming: {themeData.background_dim}%
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="80"
                    value={themeData.background_dim}
                    onChange={(e) => setThemeData(prev => ({ ...prev, background_dim: parseInt(e.target.value) }))}
                    className="w-full"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    onClick={handleSaveTheme}
                    disabled={loading}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white py-3 px-4 rounded-xl font-medium transition-colors"
                  >
                    {loading ? 'Saving...' : 'Apply Theme'}
                  </button>
                  <button
                    onClick={() => setThemeData({
                      background_image: '',
                      background_blur: 5,
                      background_dim: 30,
                    })}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 px-4 rounded-xl font-medium transition-colors"
                  >
                    Reset
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Society Info */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <h3 className="font-semibold text-gray-900 mb-4">Society Information</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Society Name</span>
                <span className="font-medium">{societySettings?.society_name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Society Code</span>
                <span className="font-medium font-mono">{user?.society_code}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Member Since</span>
                <span className="font-medium">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                </span>
              </div>
            </div>
          </div>

          {/* Logout */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-xl font-medium transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <BottomNavigation />
      </div>
    </BackgroundWrapper>
  );
}
