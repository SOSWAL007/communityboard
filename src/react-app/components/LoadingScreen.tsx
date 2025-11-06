import { Loader2 } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <div className="animate-spin mb-4">
        <Loader2 className="w-12 h-12 text-blue-600" />
      </div>
      <h2 className="text-xl font-semibold text-gray-700 mb-2">SocietyConnect</h2>
      <p className="text-gray-500">Loading your community...</p>
    </div>
  );
}
