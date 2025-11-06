import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import { Shield, ArrowRight } from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { user: mochaUser } = useAuth();
  const { user, refreshUserData } = useSociety();
  const [loading, setLoading] = useState(false);

  const handleToggleAdmin = async () => {
    if (!mochaUser) {
      // Redirect to regular login if not authenticated
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      const response = await fetch('/api/admin/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.isAdmin) {
          await refreshUserData();
          navigate('/admin/dashboard');
        } else {
          navigate('/dashboard');
        }
      } else {
        alert('Failed to toggle admin access');
      }
    } catch (error) {
      console.error('Error toggling admin access:', error);
      alert('An error occurred');
    } finally {
      setLoading(false);
    }
  };

  // If already admin, redirect to admin dashboard
  if (user && user.is_admin) {
    navigate('/admin/dashboard');
    return null;
  }

  // If regular user, show option to become admin
  if (mochaUser && user && !user.is_admin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-br from-red-600 to-orange-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-xl">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Access</h1>
            <p className="text-gray-600">Enable admin privileges for your account</p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="text-center mb-6">
              <p className="text-gray-700 mb-4">
                You are currently logged in as a regular user. Would you like to enable admin privileges?
              </p>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Admin access allows you to manage society codes, bookings, funds, and business ads.
                </p>
              </div>
            </div>

            <button
              onClick={handleToggleAdmin}
              disabled={loading}
              className="w-full bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <Shield className="w-5 h-5" />
              <span>{loading ? 'Enabling Admin Access...' : 'Enable Admin Access'}</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => navigate('/dashboard')}
              className="w-full mt-4 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 px-4 rounded-xl font-medium transition-colors"
            >
              Continue as Regular User
            </button>
          </div>
        </div>
      </div>
    );
  }

  // If not logged in, redirect to login
  if (!mochaUser) {
    navigate('/login');
    return null;
  }

  return null;
}
