import { useState, useEffect } from 'react';
import { Plus, Paperclip, AlertTriangle } from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import TopHeader from '@/react-app/components/TopHeader';
import BottomNavigation from '@/react-app/components/BottomNavigation';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';

interface Notice {
  id: number;
  title: string;
  content: string;
  is_urgent: boolean;
  attachments?: string;
  created_at: string;
}

type FilterType = 'all' | 'urgent' | 'events';

export default function NoticesPage() {
  const { user } = useSociety();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    if (user?.society_code) {
      fetchNotices();
    }
  }, [user?.society_code]);

  const fetchNotices = async () => {
    try {
      const response = await fetch(`/api/notices/${user?.society_code}`);
      if (response.ok) {
        const data = await response.json();
        setNotices(data);
      }
    } catch (error) {
      console.error('Failed to fetch notices:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredNotices = notices.filter(notice => {
    if (filter === 'urgent') return notice.is_urgent;
    if (filter === 'events') return notice.title.toLowerCase().includes('event') || notice.title.toLowerCase().includes('celebration');
    return true;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
  };

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pb-20">
        <TopHeader title="Notice Board" showSearch />
        
        <div className="px-4 py-6">
          {/* Filter Tabs */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-2 mb-6 shadow-lg border border-white/20">
            <div className="flex space-x-1">
              {[
                { key: 'all', label: 'All' },
                { key: 'urgent', label: 'Urgent' },
                { key: 'events', label: 'Events' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key as FilterType)}
                  className={`flex-1 py-2 px-4 rounded-xl text-sm font-medium transition-all ${
                    filter === key
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Notices List */}
          <div className="space-y-4">
            {loading ? (
              // Loading skeleton
              Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
                  <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))
            ) : filteredNotices.length === 0 ? (
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-12 text-center shadow-lg border border-white/20">
                <div className="w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  📋
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Notices Found</h3>
                <p className="text-gray-600">
                  {filter === 'all' 
                    ? 'Your society admin hasn\'t posted any notices yet.'
                    : `No ${filter} notices at the moment.`
                  }
                </p>
              </div>
            ) : (
              filteredNotices.map((notice) => (
                <div 
                  key={notice.id} 
                  className={`bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 ${
                    notice.is_urgent ? 'ring-2 ring-red-200' : ''
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      {notice.is_urgent && (
                        <div className="flex items-center space-x-1 bg-red-100 text-red-600 px-2 py-1 rounded-full">
                          <AlertTriangle className="w-3 h-3" />
                          <span className="text-xs font-medium">URGENT</span>
                        </div>
                      )}
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatDate(notice.created_at)}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    {notice.title}
                  </h3>
                  
                  <div className="text-gray-700 mb-4 leading-relaxed">
                    {notice.content.split('\n').map((paragraph, index) => (
                      <p key={index} className="mb-2 last:mb-0">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                  
                  {notice.attachments && (
                    <div className="flex items-center space-x-2 text-blue-600 bg-blue-50 p-3 rounded-lg">
                      <Paperclip className="w-4 h-4" />
                      <span className="text-sm font-medium">Attachment available</span>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Add Notice Button (Admin only) */}
          <button className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-all duration-200 transform hover:scale-110">
            <Plus className="w-6 h-6" />
          </button>
        </div>

        <BottomNavigation />
      </div>
    </BackgroundWrapper>
  );
}
