import { useState, useEffect } from 'react';
import { Plus, ArrowUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import TopHeader from '@/react-app/components/TopHeader';
import BottomNavigation from '@/react-app/components/BottomNavigation';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';
import ComplaintModal from '@/react-app/components/ComplaintModal';

interface Complaint {
  id: number;
  title: string;
  description: string;
  status: 'pending' | 'in_progress' | 'resolved';
  upvotes: number;
  created_at: string;
  author_id?: number;
}

type TabType = 'recent' | 'most_voted' | 'my_complaints';

const statusConfig = {
  pending: { icon: Clock, label: 'Pending', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  in_progress: { icon: AlertCircle, label: 'In Progress', color: 'bg-blue-100 text-blue-700 border-blue-200' },
  resolved: { icon: CheckCircle, label: 'Resolved', color: 'bg-green-100 text-green-700 border-green-200' },
};

export default function ComplaintsPage() {
  const { user } = useSociety();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('recent');
  const [showComplaintModal, setShowComplaintModal] = useState(false);

  useEffect(() => {
    if (user?.society_code) {
      fetchComplaints();
    }
  }, [user?.society_code]);

  const fetchComplaints = async () => {
    try {
      // For now, we'll use mock data since we haven't implemented the complaints API yet
      const mockComplaints: Complaint[] = [
        {
          id: 1,
          title: "Water leakage in basement parking",
          description: "There's a persistent water leak in the basement parking area near pillar B-3. It's causing damage to vehicles and creating a slipping hazard.",
          status: "pending",
          upvotes: 12,
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          author_id: 1,
        },
        {
          id: 2,
          title: "Elevator maintenance required",
          description: "The main elevator is making strange noises and sometimes stops between floors. This is a safety concern for all residents.",
          status: "in_progress",
          upvotes: 8,
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          author_id: 2,
        },
        {
          id: 3,
          title: "Garbage collection timing",
          description: "The garbage truck comes very early in the morning (5 AM) and is very noisy. Can we request a later timing?",
          status: "resolved",
          upvotes: 15,
          created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
          author_id: 3,
        },
      ];
      setComplaints(mockComplaints);
    } catch (error) {
      console.error('Failed to fetch complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredComplaints = () => {
    let filtered = [...complaints];
    
    switch (activeTab) {
      case 'most_voted':
        return filtered.sort((a, b) => b.upvotes - a.upvotes);
      case 'my_complaints':
        return filtered.filter(complaint => complaint.author_id === user?.id);
      case 'recent':
      default:
        return filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
  };

  const handleComplaintSubmit = async (complaintData: any) => {
    try {
      const response = await fetch('/api/complaints', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(complaintData),
      });

      if (response.ok) {
        await fetchComplaints();
        alert('Complaint submitted successfully!');
      } else {
        alert('Failed to submit complaint. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting complaint:', error);
      alert('Failed to submit complaint. Please try again.');
    }
  };

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pb-20">
        <TopHeader title="Complaints" showSearch />
        
        <div className="px-4 py-6">
          {/* Tabs */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-2 mb-6 shadow-lg border border-white/20">
            <div className="grid grid-cols-3 gap-1">
              {[
                { key: 'recent', label: 'Recent' },
                { key: 'most_voted', label: 'Most Voted' },
                { key: 'my_complaints', label: 'My Complaints' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key as TabType)}
                  className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                    activeTab === key
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Complaints List */}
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
            ) : getFilteredComplaints().length === 0 ? (
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-12 text-center shadow-lg border border-white/20">
                <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  🔧
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Complaints Found</h3>
                <p className="text-gray-600">
                  {activeTab === 'my_complaints' 
                    ? 'You haven\'t raised any complaints yet.'
                    : 'No complaints have been raised in your society.'
                  }
                </p>
              </div>
            ) : (
              getFilteredComplaints().map((complaint) => {
                const StatusIcon = statusConfig[complaint.status].icon;
                
                return (
                  <div key={complaint.id} className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {complaint.title}
                        </h3>
                        <p className="text-gray-700 text-sm leading-relaxed mb-3">
                          {complaint.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <button className="flex items-center space-x-1 bg-gray-100 hover:bg-blue-100 px-3 py-1 rounded-full transition-colors">
                          <ArrowUp className="w-4 h-4 text-gray-600" />
                          <span className="text-sm font-medium text-gray-700">{complaint.upvotes}</span>
                        </button>
                        
                        <div className={`flex items-center space-x-1 px-3 py-1 rounded-full border ${statusConfig[complaint.status].color}`}>
                          <StatusIcon className="w-3 h-3" />
                          <span className="text-xs font-medium">{statusConfig[complaint.status].label}</span>
                        </div>
                      </div>
                      
                      <span className="text-xs text-gray-500">
                        {formatDate(complaint.created_at)}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Add Complaint Button */}
          <button 
            onClick={() => setShowComplaintModal(true)}
            className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-all duration-200 transform hover:scale-110"
          >
            <Plus className="w-6 h-6" />
          </button>

          {/* Complaint Modal */}
          <ComplaintModal
            isOpen={showComplaintModal}
            onClose={() => setShowComplaintModal(false)}
            onSubmit={handleComplaintSubmit}
          />
        </div>

        <BottomNavigation />
      </div>
    </BackgroundWrapper>
  );
}
