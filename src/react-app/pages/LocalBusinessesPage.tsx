import { useState, useEffect } from 'react';
import { Phone, MapPin, Star, Building, ExternalLink } from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import TopHeader from '@/react-app/components/TopHeader';
import BottomNavigation from '@/react-app/components/BottomNavigation';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';
import type { BusinessAd } from '@/shared/types';

export default function LocalBusinessesPage() {
  const { user } = useSociety();
  const [ads, setAds] = useState<BusinessAd[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.society_code) {
      fetchAds();
    }
  }, [user?.society_code]);

  const fetchAds = async () => {
    try {
      const response = await fetch(`/api/ads/${user?.society_code}`);
      if (response.ok) {
        const data = await response.json();
        setAds(data);
      }
    } catch (error) {
      console.error('Failed to fetch business ads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCallBusiness = (phone: string) => {
    if (phone) {
      window.open(`tel:${phone}`);
    }
  };

  const categories = [
    { name: 'All', icon: Building, count: ads.length },
    { name: 'Food', icon: Building, count: ads.filter(ad => ad.title.toLowerCase().includes('food') || ad.title.toLowerCase().includes('restaurant')).length },
    { name: 'Services', icon: Building, count: ads.filter(ad => ad.title.toLowerCase().includes('service') || ad.title.toLowerCase().includes('repair')).length },
    { name: 'Shopping', icon: Building, count: ads.filter(ad => ad.title.toLowerCase().includes('shop') || ad.title.toLowerCase().includes('store')).length },
  ];

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pb-20">
        <TopHeader title="Local Businesses" />
        
        <div className="px-4 py-6 space-y-6">
          {/* Categories */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 shadow-lg border border-white/20">
            <div className="flex space-x-2 overflow-x-auto">
              {categories.map(({ name, icon: Icon, count }) => (
                <button
                  key={name}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-100 hover:bg-blue-200 rounded-xl text-blue-700 font-medium whitespace-nowrap transition-colors"
                >
                  <Icon className="w-4 h-4" />
                  <span>{name}</span>
                  <span className="bg-blue-200 text-blue-800 text-xs px-2 py-1 rounded-full">
                    {count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Business Ads */}
          <div className="space-y-4">
            {loading ? (
              // Loading skeleton
              Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20 animate-pulse">
                  <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 bg-gray-200 rounded-xl"></div>
                    <div className="flex-1">
                      <div className="h-5 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-3"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : ads.length === 0 ? (
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-lg border border-white/20 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <Building className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Business Ads Yet</h3>
                <p className="text-gray-600">
                  Local business advertisements will appear here once posted by the admin.
                </p>
              </div>
            ) : (
              ads.map((ad) => (
                <div key={ad.id} className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
                  <div className="flex items-start space-x-4">
                    {/* Business Image/Icon */}
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-green-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      {ad.image_url ? (
                        <img 
                          src={ad.image_url} 
                          alt={ad.title}
                          className="w-full h-full object-cover rounded-xl"
                        />
                      ) : (
                        <Building className="w-8 h-8 text-blue-600" />
                      )}
                    </div>

                    {/* Business Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {ad.title}
                        </h3>
                        <div className="flex items-center space-x-1 text-yellow-500 ml-2">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="text-sm text-gray-600">4.5</span>
                        </div>
                      </div>

                      {ad.description && (
                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                          {ad.description}
                        </p>
                      )}

                      {/* Contact Info */}
                      <div className="space-y-2">
                        {ad.contact_phone && (
                          <button
                            onClick={() => handleCallBusiness(ad.contact_phone!)}
                            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            <Phone className="w-4 h-4" />
                            <span className="text-sm font-medium">{ad.contact_phone}</span>
                          </button>
                        )}

                        {ad.contact_info && (
                          <div className="flex items-center space-x-2 text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span className="text-sm">{ad.contact_info}</span>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-2 mt-4">
                        {ad.contact_phone && (
                          <button
                            onClick={() => handleCallBusiness(ad.contact_phone!)}
                            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                          >
                            <Phone className="w-4 h-4" />
                            <span>Call Now</span>
                          </button>
                        )}

                        <button className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                          <ExternalLink className="w-4 h-4" />
                          <span>More Info</span>
                        </button>
                      </div>

                      {/* Posted Date */}
                      <p className="text-xs text-gray-500 mt-3">
                        Posted on {new Date(ad.created_at).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Promote Your Business */}
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
            <h3 className="text-lg font-bold mb-2">Want to Promote Your Business?</h3>
            <p className="text-purple-100 text-sm mb-4">
              Contact your society admin to feature your business here and reach your neighbors.
            </p>
            <button className="bg-white text-purple-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-50 transition-colors">
              Contact Admin
            </button>
          </div>
        </div>

        <BottomNavigation />
      </div>
    </BackgroundWrapper>
  );
}
