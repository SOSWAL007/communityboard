import { useState, useEffect } from 'react';
import { Phone, Search, Star, Plus } from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import TopHeader from '@/react-app/components/TopHeader';
import BottomNavigation from '@/react-app/components/BottomNavigation';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';

interface EmergencyContact {
  id: number;
  service_type: string;
  name: string;
  phone: string;
  rating: number;
}

const emergencyServices = [
  { type: 'Plumber', icon: '🔧', color: 'bg-blue-100 text-blue-600' },
  { type: 'Electrician', icon: '⚡', color: 'bg-yellow-100 text-yellow-600' },
  { type: 'Carpenter', icon: '🔨', color: 'bg-brown-100 text-brown-600' },
  { type: 'Security', icon: '🛡️', color: 'bg-red-100 text-red-600' },
  { type: 'Cleaning', icon: '🧹', color: 'bg-green-100 text-green-600' },
  { type: 'Pest Control', icon: '🐛', color: 'bg-purple-100 text-purple-600' },
  { type: 'Medical', icon: '🏥', color: 'bg-pink-100 text-pink-600' },
  { type: 'Fire Emergency', icon: '🚒', color: 'bg-red-100 text-red-600' },
];

export default function EmergencyContactsPage() {
  const { } = useSociety();
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<string>('all');

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      // Mock data for now
      const mockContacts: EmergencyContact[] = [
        { id: 1, service_type: 'Plumber', name: 'Rajesh Kumar', phone: '+91 98765 43210', rating: 4.5 },
        { id: 2, service_type: 'Electrician', name: 'Amit Singh', phone: '+91 87654 32109', rating: 4.2 },
        { id: 3, service_type: 'Security', name: 'Vijay Sharma', phone: '+91 76543 21098', rating: 4.8 },
        { id: 4, service_type: 'Carpenter', name: 'Suresh Reddy', phone: '+91 65432 10987', rating: 4.3 },
        { id: 5, service_type: 'Medical', name: 'Dr. Priya Patel', phone: '+91 54321 09876', rating: 4.9 },
        { id: 6, service_type: 'Cleaning', name: 'Lakshmi Devi', phone: '+91 43210 98765', rating: 4.1 },
      ];
      setContacts(mockContacts);
    } catch (error) {
      console.error('Failed to fetch contacts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCall = (phone: string) => {
    window.open(`tel:${phone}`, '_self');
  };

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         contact.service_type.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesService = selectedService === 'all' || contact.service_type === selectedService;
    return matchesSearch && matchesService;
  });

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        className={`w-3 h-3 ${
          index < Math.floor(rating)
            ? 'text-yellow-400 fill-current'
            : 'text-gray-300'
        }`}
      />
    ));
  };

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pb-20">
        <TopHeader title="Emergency Contacts" />
        
        <div className="px-4 py-6">
          {/* Search Bar */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 mb-6 shadow-lg border border-white/20">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search services or names..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Service Type Filter */}
          <div className="mb-6">
            <div className="flex overflow-x-auto space-x-2 pb-2">
              <button
                onClick={() => setSelectedService('all')}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  selectedService === 'all'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/90 text-gray-600 hover:bg-gray-50'
                }`}
              >
                All
              </button>
              {emergencyServices.map((service) => (
                <button
                  key={service.type}
                  onClick={() => setSelectedService(service.type)}
                  className={`flex-shrink-0 flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    selectedService === service.type
                      ? 'bg-blue-600 text-white'
                      : 'bg-white/90 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>{service.icon}</span>
                  <span>{service.type}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Contacts List */}
          <div className="space-y-4">
            {loading ? (
              // Loading skeleton
              Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 animate-pulse">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : filteredContacts.length === 0 ? (
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-12 text-center shadow-lg border border-white/20">
                <div className="w-16 h-16 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  📞
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Contacts Found</h3>
                <p className="text-gray-600">
                  {searchQuery 
                    ? `No contacts found for "${searchQuery}"`
                    : 'No emergency contacts available for this service.'
                  }
                </p>
              </div>
            ) : (
              filteredContacts.map((contact) => {
                const serviceConfig = emergencyServices.find(s => s.type === contact.service_type);
                
                return (
                  <div key={contact.id} className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                          serviceConfig?.color || 'bg-gray-100'
                        }`}>
                          {serviceConfig?.icon || '🔧'}
                        </div>
                        
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">{contact.name}</h3>
                          <p className="text-sm text-gray-600 mb-1">{contact.service_type}</p>
                          <div className="flex items-center space-x-1">
                            {renderStars(contact.rating)}
                            <span className="text-sm text-gray-500 ml-2">({contact.rating})</span>
                          </div>
                        </div>
                      </div>
                      
                      <button
                        onClick={() => handleCall(contact.phone)}
                        className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-full transition-colors shadow-lg"
                      >
                        <Phone className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-sm text-gray-600 font-mono">{contact.phone}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Add Contact Button */}
          <button className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-all duration-200 transform hover:scale-110">
            <Plus className="w-6 h-6" />
          </button>
        </div>

        <BottomNavigation />
      </div>
    </BackgroundWrapper>
  );
}
