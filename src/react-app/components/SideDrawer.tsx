import { useNavigate } from 'react-router';
import { X, FileText, Phone, Building, DollarSign, User, LogOut, MessageSquare, Calendar, ShoppingBag, Shield } from 'lucide-react';
import { useAuth } from '@getmocha/users-service/react';
import { useSociety } from '@/react-app/context/SocietyContext';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { path: '/notices', icon: FileText, label: 'Notices', color: 'text-blue-600' },
  { path: '/complaints', icon: MessageSquare, label: 'Complaints', color: 'text-orange-600' },
  { path: '/bookings', icon: Calendar, label: 'Hall Booking', color: 'text-purple-600' },
  { path: '/emergency', icon: Phone, label: 'Emergency Contacts', color: 'text-red-600' },
  { path: '/local-businesses', icon: Building, label: 'Local Businesses', color: 'text-green-600' },
  { path: '/funds', icon: DollarSign, label: 'Funds & Transparency', color: 'text-yellow-600' },
  { path: '/marketplace', icon: ShoppingBag, label: 'Buy & Sell', color: 'text-indigo-600' },
];

export default function SideDrawer({ isOpen, onClose }: SideDrawerProps) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { user, societySettings } = useSociety();

  const handleNavigation = (path: string) => {
    navigate(path);
    onClose();
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 transition-opacity"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className="fixed top-0 left-0 h-full w-80 max-w-[80vw] bg-white z-50 transform transition-transform shadow-xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Menu</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-white/80">{societySettings?.society_name}</p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <div className="flex-1 py-4">
          {menuItems.map(({ path, icon: Icon, label, color }) => (
            <button
              key={path}
              onClick={() => handleNavigation(path)}
              className="w-full flex items-center space-x-3 px-6 py-4 text-left hover:bg-gray-50 transition-colors"
            >
              <Icon className={`w-5 h-5 ${color}`} />
              <span className="font-medium text-gray-700">{label}</span>
            </button>
          ))}
        </div>

        {/* Admin Section */}
        {user?.is_admin && (
          <div className="border-t border-gray-200 py-4">
            <h3 className="px-6 text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
              Admin
            </h3>
            <button
              onClick={() => handleNavigation('/admin/dashboard')}
              className="w-full flex items-center space-x-3 px-6 py-4 text-left hover:bg-gray-50 transition-colors"
            >
              <Shield className="w-5 h-5 text-red-600" />
              <span className="font-medium text-gray-700">Admin Dashboard</span>
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-gray-200 p-4">
          {!user?.is_admin && (
            <button
              onClick={() => handleNavigation('/admin/login')}
              className="w-full flex items-center space-x-3 px-2 py-3 text-left text-purple-600 hover:bg-purple-50 rounded-lg transition-colors mb-2"
            >
              <Shield className="w-5 h-5" />
              <span className="font-medium">Admin Access</span>
            </button>
          )}
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-2 py-3 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}
