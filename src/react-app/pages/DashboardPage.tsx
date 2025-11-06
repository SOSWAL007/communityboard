import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { MessageSquare, Calendar, Phone, ShoppingBag, Building, DollarSign, ChevronLeft, ChevronRight } from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import TopHeader from '@/react-app/components/TopHeader';
import BottomNavigation from '@/react-app/components/BottomNavigation';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';

interface Notice {
  id: number;
  title: string;
  content: string;
  is_urgent: boolean;
  created_at: string;
}

const quickActions = [
  { path: '/complaints', icon: MessageSquare, label: 'Complaints', color: 'bg-red-100 text-red-600' },
  { path: '/bookings', icon: Calendar, label: 'Book Hall', color: 'bg-blue-100 text-blue-600' },
  { path: '/emergency', icon: Phone, label: 'Emergency', color: 'bg-yellow-100 text-yellow-600' },
  { path: '/marketplace', icon: ShoppingBag, label: 'Buy & Sell', color: 'bg-green-100 text-green-600' },
  { path: '/local-businesses', icon: Building, label: 'Businesses', color: 'bg-purple-100 text-purple-600' },
  { path: '/funds', icon: DollarSign, label: 'Funds', color: 'bg-indigo-100 text-indigo-600' },
];

export default function DashboardPage() {
  const navigate = useNavigate();
  const { user, societySettings } = useSociety();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [currentNoticeIndex, setCurrentNoticeIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    if (user?.society_code) {
      fetchNotices();
    }
  }, [user?.society_code]);

  useEffect(() => {
    if (notices.length > 1) {
      const interval = setInterval(() => {
        setCurrentNoticeIndex((prev) => (prev + 1) % notices.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [notices.length]);

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/notices/${user?.society_code}`);
      if (response.ok) {
        const data = await response.json();
        setNotices(data.slice(0, 5)); // Show only top 5 notices
      }
    } catch (error) {
      console.error('Failed to fetch notices:', error);
    } finally {
      setLoading(false);
    }
  };

  const nextNotice = () => {
    setCurrentNoticeIndex((prev) => (prev + 1) % notices.length);
  };

  const prevNotice = () => {
    setCurrentNoticeIndex((prev) => (prev - 1 + notices.length) % notices.length);
  };

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pb-20">
        <TopHeader />
        
        <div className="px-4 py-6 space-y-6">
          {/* Welcome Section */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Welcome, {user?.name?.split(' ')[0]}! 👋
                </h2>
                <p className="text-gray-600">
                  {societySettings?.society_name} • {user?.house_number}
                </p>
              </div>
              {societySettings?.society_logo && (
                <img 
                  src={societySettings.society_logo} 
                  alt="Society Logo"
                  className="w-16 h-16 rounded-lg object-cover"
                />
              )}
            </div>
          </div>

          {/* Notice Slider */}
          {loading ? (
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 animate-pulse">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
              <div className="h-20 bg-gray-200 rounded"></div>
            </div>
          ) : notices.length > 0 && (
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">📢 Important Notices</h3>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={prevNotice}
                    className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-sm text-gray-500">
                    {currentNoticeIndex + 1} / {notices.length}
                  </span>
                  <button 
                    onClick={nextNotice}
                    className="p-1 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="relative overflow-hidden rounded-xl">
                <div 
                  className="flex transition-transform duration-300 ease-in-out"
                  style={{ transform: `translateX(-${currentNoticeIndex * 100}%)` }}
                >
                  {notices.map((notice) => (
                    <div key={notice.id} className="w-full flex-shrink-0">
                      <div className={`p-4 rounded-xl border-l-4 ${
                        notice.is_urgent 
                          ? 'bg-red-50 border-red-500' 
                          : 'bg-blue-50 border-blue-500'
                      }`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900 mb-1">
                              {notice.is_urgent && '🚨 '}{notice.title}
                            </h4>
                            <p className="text-sm text-gray-600 line-clamp-2">
                              {notice.content}
                            </p>
                            <p className="text-xs text-gray-500 mt-2">
                              {new Date(notice.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <button 
                onClick={() => navigate('/notices')}
                className="w-full mt-4 text-center text-blue-600 font-medium text-sm hover:text-blue-700 transition-colors"
              >
                View All Notices →
              </button>
            </div>
          )}

          {/* Quick Actions Grid */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-3 gap-4">
              {quickActions.map(({ path, icon: Icon, label, color }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className="flex flex-col items-center p-4 rounded-xl hover:bg-gray-50 transition-all duration-200 transform hover:scale-105"
                >
                  <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-3`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 text-center leading-tight">
                    {label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Water tank cleaning completed</p>
                  <p className="text-xs text-gray-500">2 hours ago</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">New complaint: Lift maintenance</p>
                  <p className="text-xs text-gray-500">1 day ago</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Hall booking approved for tomorrow</p>
                  <p className="text-xs text-gray-500">2 days ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <BottomNavigation />
      </div>
    </BackgroundWrapper>
  );
}
