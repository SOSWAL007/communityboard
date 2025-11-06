import { useState } from 'react';
import { Menu, Bell, Search } from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import { useNotifications } from '@/react-app/context/NotificationContext';
import SideDrawer from './SideDrawer';

interface TopHeaderProps {
  title?: string;
  showSearch?: boolean;
  showNotifications?: boolean;
}

export default function TopHeader({ title, showSearch = false, showNotifications = true }: TopHeaderProps) {
  const { user, societySettings } = useSociety();
  const { unreadCount } = useNotifications();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <>
      <div className="bg-white border-b border-gray-200 px-4 py-3 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            
            <div>
              {title ? (
                <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
              ) : (
                <>
                  <h1 className="text-lg font-semibold text-gray-900">
                    {societySettings?.society_name || 'SocietyConnect'}
                  </h1>
                  {user?.house_number && (
                    <p className="text-sm text-gray-500">{user.house_number}</p>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {showSearch && (
              <button className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors">
                <Search className="w-5 h-5" />
              </button>
            )}
            
            {showNotifications && (
              <button className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors relative">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                    <span className="text-xs text-white font-medium">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  </div>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      <SideDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />
    </>
  );
}
