import { useState, useEffect } from 'react';
import { Plus, Search, Heart, MessageCircle } from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import TopHeader from '@/react-app/components/TopHeader';
import BottomNavigation from '@/react-app/components/BottomNavigation';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';

interface MarketplaceItem {
  id: number;
  title: string;
  description?: string;
  price: number;
  category?: string;
  images?: string;
  seller_name: string;
  is_sold: boolean;
  created_at: string;
}

const categories = [
  'All',
  'Furniture',
  'Electronics',
  'Clothes',
  'Books',
  'Appliances',
  'Sports',
  'Others'
];

export default function MarketplacePage() {
  const { } = useSociety();
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      // Mock data for now
      const mockItems: MarketplaceItem[] = [
        {
          id: 1,
          title: 'Sofa Set - 3+2 Seater',
          description: 'Excellent condition sofa set, barely used. Moving out sale.',
          price: 25000,
          category: 'Furniture',
          images: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400',
          seller_name: 'Priya Sharma',
          is_sold: false,
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 2,
          title: 'iPhone 13 - 128GB',
          description: 'Perfect working condition, no scratches. All accessories included.',
          price: 45000,
          category: 'Electronics',
          images: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400',
          seller_name: 'Rahul Kumar',
          is_sold: false,
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 3,
          title: 'Study Table with Chair',
          description: 'Wooden study table with matching chair. Great for kids.',
          price: 8000,
          category: 'Furniture',
          images: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400',
          seller_name: 'Anjali Patel',
          is_sold: true,
          created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 4,
          title: 'Washing Machine - Samsung',
          description: '7kg fully automatic washing machine. 2 years old, well maintained.',
          price: 18000,
          category: 'Appliances',
          images: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=400',
          seller_name: 'Suresh Reddy',
          is_sold: false,
          created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ];
      setItems(mockItems);
    } catch (error) {
      console.error('Failed to fetch marketplace items:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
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

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pb-20">
        <TopHeader title="Buy & Sell" />
        
        <div className="px-4 py-6">
          {/* Search Bar */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-4 mb-6 shadow-lg border border-white/20">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Category Filter */}
          <div className="mb-6">
            <div className="flex overflow-x-auto space-x-2 pb-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-green-600 text-white'
                      : 'bg-white/90 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-2 gap-4">
            {loading ? (
              // Loading skeleton
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="bg-white/90 backdrop-blur-sm rounded-2xl overflow-hidden shadow-lg border border-white/20 animate-pulse">
                  <div className="h-40 bg-gray-200"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                  </div>
                </div>
              ))
            ) : filteredItems.length === 0 ? (
              <div className="col-span-2 bg-white/90 backdrop-blur-sm rounded-2xl p-12 text-center shadow-lg border border-white/20">
                <div className="w-16 h-16 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  🛍️
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No Items Found</h3>
                <p className="text-gray-600">
                  {searchQuery 
                    ? `No items found for "${searchQuery}"`
                    : 'No items available in this category.'
                  }
                </p>
              </div>
            ) : (
              filteredItems.map((item) => (
                <div key={item.id} className="bg-white/90 backdrop-blur-sm rounded-2xl overflow-hidden shadow-lg border border-white/20 hover:shadow-xl transition-all duration-200">
                  {/* Image */}
                  <div className="relative">
                    <img
                      src={item.images || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400'}
                      alt={item.title}
                      className="w-full h-40 object-cover"
                    />
                    {item.is_sold && (
                      <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                        <span className="bg-red-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                          SOLD
                        </span>
                      </div>
                    )}
                    <button className="absolute top-2 right-2 p-2 bg-white/80 backdrop-blur-sm rounded-full hover:bg-white transition-colors">
                      <Heart className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                  
                  {/* Content */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1 text-sm leading-tight">
                      {item.title}
                    </h3>
                    
                    <p className="text-lg font-bold text-green-600 mb-2">
                      {formatPrice(item.price)}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{item.seller_name}</span>
                      <span>{formatDate(item.created_at)}</span>
                    </div>
                    
                    {!item.is_sold && (
                      <button className="w-full mt-3 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg text-sm font-medium transition-colors flex items-center justify-center space-x-1">
                        <MessageCircle className="w-4 h-4" />
                        <span>Contact Seller</span>
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Item Button */}
          <button className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-all duration-200 transform hover:scale-110">
            <Plus className="w-6 h-6" />
          </button>
        </div>

        <BottomNavigation />
      </div>
    </BackgroundWrapper>
  );
}
