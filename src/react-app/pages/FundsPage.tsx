import { useState, useEffect } from 'react';
import { 
  DollarSign, Plus, TrendingUp, 
  CheckCircle, Clock, XCircle
} from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import TopHeader from '@/react-app/components/TopHeader';
import BottomNavigation from '@/react-app/components/BottomNavigation';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';
import type { Fund } from '@/shared/types';

export default function FundsPage() {
  const { user } = useSociety();
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(true);
  const [showContributeModal, setShowContributeModal] = useState(false);
  const [contributeForm, setContributeForm] = useState({
    amount: '',
    payment_type: 'contribution' as 'contribution' | 'maintenance' | 'penalty',
    usage_notes: '',
  });

  useEffect(() => {
    if (user?.society_code) {
      fetchFunds();
    }
  }, [user?.society_code]);

  const fetchFunds = async () => {
    try {
      const response = await fetch(`/api/funds/${user?.society_code}`);
      if (response.ok) {
        const data = await response.json();
        setFunds(data);
      }
    } catch (error) {
      console.error('Failed to fetch funds:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleContribute = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/funds', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: parseFloat(contributeForm.amount),
          payment_type: contributeForm.payment_type,
          usage_notes: contributeForm.usage_notes,
        }),
      });

      if (response.ok) {
        setShowContributeModal(false);
        setContributeForm({ amount: '', payment_type: 'contribution', usage_notes: '' });
        fetchFunds();
        alert('Contribution submitted successfully!');
      } else {
        alert('Failed to submit contribution');
      }
    } catch (error) {
      console.error('Error submitting contribution:', error);
      alert('Failed to submit contribution');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-green-100 text-green-700 border-green-200';
      case 'pending': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'rejected': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'rejected': return <XCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const totalFunds = funds
    .filter(fund => fund.payment_status === 'confirmed')
    .reduce((sum, fund) => sum + fund.amount, 0);

  const myContributions = funds
    .filter(fund => fund.user_id === user?.id)
    .reduce((sum, fund) => sum + (fund.payment_status === 'confirmed' ? fund.amount : 0), 0);

  const pendingContributions = funds
    .filter(fund => fund.user_id === user?.id && fund.payment_status === 'pending')
    .reduce((sum, fund) => sum + fund.amount, 0);

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pb-20">
        <TopHeader title="Society Funds" />
        
        <div className="px-4 py-6 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">Total Funds</span>
                </div>
              </div>
              <p className="text-2xl font-bold text-green-600">₹{totalFunds.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">Available balance</p>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">My Contributions</span>
                </div>
              </div>
              <p className="text-2xl font-bold text-blue-600">₹{myContributions.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">Confirmed payments</p>
            </div>

            <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-yellow-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-600">Pending</span>
                </div>
              </div>
              <p className="text-2xl font-bold text-yellow-600">₹{pendingContributions.toLocaleString()}</p>
              <p className="text-xs text-gray-500 mt-1">Awaiting approval</p>
            </div>
          </div>

          {/* Contribute Button */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Make a Contribution</h3>
            <button
              onClick={() => setShowContributeModal(true)}
              className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 px-6 rounded-xl font-medium transition-all duration-200 transform hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              <span>Contribute to Society Fund</span>
            </button>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h3>
            
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-xl animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                  </div>
                ))}
              </div>
            ) : funds.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-blue-600" />
                </div>
                <p className="text-gray-600">No fund transactions yet.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {funds.slice(0, 10).map((fund) => (
                  <div key={fund.id} className="p-4 border border-gray-200 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          <DollarSign className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {fund.user_name || 'Society Fund'}
                          </h4>
                          <p className="text-sm text-gray-600 capitalize">
                            {fund.payment_type}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold text-gray-900">
                          ₹{fund.amount.toLocaleString()}
                        </p>
                        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs border ${getStatusColor(fund.payment_status)}`}>
                          {getStatusIcon(fund.payment_status)}
                          <span className="capitalize">{fund.payment_status}</span>
                        </div>
                      </div>
                    </div>
                    
                    {fund.usage_notes && (
                      <p className="text-sm text-gray-600 mt-2">{fund.usage_notes}</p>
                    )}
                    
                    {fund.admin_notes && (
                      <div className="mt-2 p-2 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Admin Notes:</p>
                        <p className="text-sm text-gray-700">{fund.admin_notes}</p>
                      </div>
                    )}
                    
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(fund.created_at).toLocaleDateString('en-IN', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Contribute Modal */}
        {showContributeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Contribute to Fund</h3>
              
              <form onSubmit={handleContribute} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount (₹)
                  </label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="number"
                      required
                      value={contributeForm.amount}
                      onChange={(e) => setContributeForm(prev => ({ ...prev, amount: e.target.value }))}
                      className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="1000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Type
                  </label>
                  <select
                    value={contributeForm.payment_type}
                    onChange={(e) => setContributeForm(prev => ({ ...prev, payment_type: e.target.value as any }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="contribution">Voluntary Contribution</option>
                    <option value="maintenance">Maintenance Fee</option>
                    <option value="penalty">Penalty Payment</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={contributeForm.usage_notes}
                    onChange={(e) => setContributeForm(prev => ({ ...prev, usage_notes: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="Purpose of contribution..."
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded-xl font-medium transition-colors"
                  >
                    Submit Contribution
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowContributeModal(false)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 px-4 rounded-xl font-medium transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <BottomNavigation />
      </div>
    </BackgroundWrapper>
  );
}
