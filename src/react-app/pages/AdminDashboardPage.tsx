import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { 
  Shield, Users, Calendar, DollarSign, Megaphone, Bell, 
  Plus, Check, Eye, TrendingUp, Building
} from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';

interface AdminStats {
  totalUsers: number;
  pendingBookings: number;
  totalFunds: number;
  activeAds: number;
  unreadNotifications: number;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { user, societySettings } = useSociety();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [, setLoading] = useState(true);
  const [showSocietyForm, setShowSocietyForm] = useState(false);
  const [societyForm, setSocietyForm] = useState({
    society_code: '',
    society_name: '',
  });

  useEffect(() => {
    if (user?.society_code) {
      fetchStats();
    } else {
      setLoading(false);
    }
  }, [user?.society_code]);

  const fetchStats = async () => {
    try {
      const response = await fetch(`/api/admin/stats/${user?.society_code}`);
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to fetch admin stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSociety = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/society', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(societyForm),
      });

      if (response.ok) {
        alert('Society created successfully!');
        setShowSocietyForm(false);
        setSocietyForm({ society_code: '', society_name: '' });
        // Refresh the page or redirect
        window.location.reload();
      } else {
        const error = await response.json();
        alert(error.message || 'Failed to create society');
      }
    } catch (error) {
      console.error('Error creating society:', error);
      alert('Failed to create society');
    }
  };

  const adminActions = [
    {
      icon: Users,
      title: 'Manage Users',
      description: 'View and manage society members',
      color: 'bg-blue-100 text-blue-600',
      action: () => navigate('/admin/users'),
    },
    {
      icon: Calendar,
      title: 'Hall Bookings',
      description: 'Approve/reject booking requests',
      color: 'bg-green-100 text-green-600',
      action: () => navigate('/admin/bookings'),
    },
    {
      icon: DollarSign,
      title: 'Funds Management',
      description: 'Manage society funds and contributions',
      color: 'bg-yellow-100 text-yellow-600',
      action: () => navigate('/admin/funds'),
    },
    {
      icon: Megaphone,
      title: 'Business Ads',
      description: 'Post and manage local business ads',
      color: 'bg-purple-100 text-purple-600',
      action: () => navigate('/admin/ads'),
    },
    {
      icon: Bell,
      title: 'Notifications',
      description: 'Send announcements to residents',
      color: 'bg-red-100 text-red-600',
      action: () => navigate('/admin/notifications'),
    },
    {
      icon: Building,
      title: 'Society Settings',
      description: 'Configure society preferences',
      color: 'bg-indigo-100 text-indigo-600',
      action: () => navigate('/profile'),
    },
  ];

  return (
    <BackgroundWrapper>
      <div className="min-h-screen">
        {/* Header */}
        <div className="bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 py-4 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-red-600 to-orange-600 rounded-lg flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600">{societySettings?.society_name || 'System Admin'}</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium transition-colors"
            >
              User View
            </button>
          </div>
        </div>

        <div className="px-4 py-6 space-y-6">
          {/* Welcome Section */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Welcome, Admin {user?.name?.split(' ')[0]}! 👨‍💼
            </h2>
            <p className="text-gray-600">
              Manage your society efficiently with powerful admin tools.
            </p>
          </div>

          {/* Society Creation */}
          {!user?.society_code && (
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Create New Society</h3>
              
              {!showSocietyForm ? (
                <button
                  onClick={() => setShowSocietyForm(true)}
                  className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span>Generate Society Code</span>
                </button>
              ) : (
                <form onSubmit={handleCreateSociety} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Society Code
                    </label>
                    <input
                      type="text"
                      required
                      value={societyForm.society_code}
                      onChange={(e) => setSocietyForm(prev => ({ ...prev, society_code: e.target.value.toUpperCase() }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="SOC001"
                      style={{ textTransform: 'uppercase' }}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Society Name
                    </label>
                    <input
                      type="text"
                      required
                      value={societyForm.society_name}
                      onChange={(e) => setSocietyForm(prev => ({ ...prev, society_name: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Green Valley Apartments"
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-medium transition-colors"
                    >
                      Create Society
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSocietyForm(false)}
                      className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 px-4 rounded-xl font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* Statistics */}
          {stats && (
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Overview</h3>
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-blue-50 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <Users className="w-8 h-8 text-blue-600" />
                    <TrendingUp className="w-4 h-4 text-blue-400" />
                  </div>
                  <p className="text-2xl font-bold text-blue-600 mt-2">{stats.totalUsers}</p>
                  <p className="text-sm text-blue-600">Total Users</p>
                </div>

                <div className="bg-yellow-50 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <Calendar className="w-8 h-8 text-yellow-600" />
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                  </div>
                  <p className="text-2xl font-bold text-yellow-600 mt-2">{stats.pendingBookings}</p>
                  <p className="text-sm text-yellow-600">Pending Bookings</p>
                </div>

                <div className="bg-green-50 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <DollarSign className="w-8 h-8 text-green-600" />
                    <TrendingUp className="w-4 h-4 text-green-400" />
                  </div>
                  <p className="text-2xl font-bold text-green-600 mt-2">₹{stats.totalFunds}</p>
                  <p className="text-sm text-green-600">Total Funds</p>
                </div>

                <div className="bg-purple-50 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <Megaphone className="w-8 h-8 text-purple-600" />
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                  </div>
                  <p className="text-2xl font-bold text-purple-600 mt-2">{stats.activeAds}</p>
                  <p className="text-sm text-purple-600">Active Ads</p>
                </div>

                <div className="bg-red-50 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <Bell className="w-8 h-8 text-red-600" />
                    {stats.unreadNotifications > 0 && <div className="w-2 h-2 bg-red-500 rounded-full"></div>}
                  </div>
                  <p className="text-2xl font-bold text-red-600 mt-2">{stats.unreadNotifications}</p>
                  <p className="text-sm text-red-600">Unread Notifications</p>
                </div>
              </div>
            </div>
          )}

          {/* Admin Actions */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Tools</h3>
            <div className="grid grid-cols-2 gap-4">
              {adminActions.map(({ icon: Icon, title, description, color, action }) => (
                <button
                  key={title}
                  onClick={action}
                  className="flex flex-col items-start p-4 rounded-xl hover:bg-gray-50 transition-all duration-200 transform hover:scale-105 text-left"
                >
                  <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-3`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="font-medium text-gray-900 mb-1">{title}</h4>
                  <p className="text-sm text-gray-600 leading-tight">{description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center justify-between p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                <div className="flex items-center space-x-3">
                  <Check className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-blue-900">Approve Recent Bookings</span>
                </div>
                <span className="text-sm text-blue-600">{stats?.pendingBookings || 0} pending</span>
              </button>

              <button className="w-full flex items-center justify-between p-3 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                <div className="flex items-center space-x-3">
                  <Eye className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-900">Review Fund Contributions</span>
                </div>
                <span className="text-sm text-green-600">View all</span>
              </button>

              <button className="w-full flex items-center justify-between p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
                <div className="flex items-center space-x-3">
                  <Plus className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-purple-900">Post New Business Ad</span>
                </div>
                <span className="text-sm text-purple-600">Create</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </BackgroundWrapper>
  );
}
