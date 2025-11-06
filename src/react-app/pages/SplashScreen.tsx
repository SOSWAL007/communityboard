import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import { useSociety } from '@/react-app/context/SocietyContext';
import { Building2, Users, MessageCircle, Shield } from 'lucide-react';

export default function SplashScreen() {
  const navigate = useNavigate();
  const { user: mochaUser, isPending } = useAuth();
  const { user: societyUser, loading } = useSociety();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showSplash && !isPending && !loading) {
      if (mochaUser && societyUser) {
        navigate('/dashboard', { replace: true });
      } else if (mochaUser && !societyUser) {
        navigate('/register', { replace: true });
      } else {
        navigate('/login', { replace: true });
      }
    }
  }, [showSplash, mochaUser, societyUser, isPending, loading, navigate]);

  if (!showSplash) {
    return null;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-green-600 text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 animate-bounce">
          <Building2 className="w-16 h-16" />
        </div>
        <div className="absolute top-32 right-16 animate-bounce delay-300">
          <Users className="w-12 h-12" />
        </div>
        <div className="absolute bottom-32 left-20 animate-bounce delay-500">
          <MessageCircle className="w-14 h-14" />
        </div>
        <div className="absolute bottom-20 right-12 animate-bounce delay-700">
          <Shield className="w-10 h-10" />
        </div>
      </div>

      {/* Main Content */}
      <div className="text-center z-10 px-8">
        <div className="mb-8 animate-pulse">
          <div className="w-24 h-24 bg-white bg-opacity-20 rounded-3xl mx-auto mb-6 flex items-center justify-center backdrop-blur-sm">
            <Building2 className="w-12 h-12 text-white" />
          </div>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold mb-4 animate-fade-in">
          SocietyConnect
        </h1>
        
        <p className="text-xl md:text-2xl text-blue-100 font-light mb-8 animate-fade-in-delay">
          Connecting Communities,<br />
          Simplifying Society Living
        </p>

        <div className="flex justify-center space-x-2 mb-8">
          <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-100"></div>
          <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-200"></div>
        </div>
      </div>

      {/* Bottom Wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="w-full h-20 fill-current text-white opacity-20">
          <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z"></path>
        </svg>
      </div>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
        
        .animate-fade-in-delay {
          animation: fade-in 1s ease-out 0.5s both;
        }
      `}</style>
    </div>
  );
}
