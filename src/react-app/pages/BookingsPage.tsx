import { useState, useEffect } from 'react';
import { Plus, Calendar as CalendarIcon, Clock, Users, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { useSociety } from '@/react-app/context/SocietyContext';
import TopHeader from '@/react-app/components/TopHeader';
import BottomNavigation from '@/react-app/components/BottomNavigation';
import BackgroundWrapper from '@/react-app/components/BackgroundWrapper';
import BookingModal from '@/react-app/components/BookingModal';

interface HallBooking {
  id: number;
  booking_date: string;
  time_slot: string;
  purpose: string;
  guest_count?: number;
  status: 'pending' | 'approved' | 'rejected';
  booker_name: string;
  created_at: string;
}



const statusConfig = {
  pending: { icon: AlertCircle, label: 'Pending', color: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  approved: { icon: CheckCircle, label: 'Approved', color: 'bg-green-100 text-green-700 border-green-200' },
  rejected: { icon: XCircle, label: 'Rejected', color: 'bg-red-100 text-red-700 border-red-200' },
};

export default function BookingsPage() {
  const { user } = useSociety();
  const [bookings, setBookings] = useState<HallBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      // Mock data for now
      const mockBookings: HallBooking[] = [
        {
          id: 1,
          booking_date: '2024-01-25',
          time_slot: '6:00 PM - 10:00 PM',
          purpose: 'Birthday Party',
          guest_count: 25,
          status: 'approved',
          booker_name: 'Priya Sharma',
          created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 2,
          booking_date: '2024-01-28',
          time_slot: '1:00 PM - 5:00 PM',
          purpose: 'Wedding Anniversary',
          guest_count: 15,
          status: 'pending',
          booker_name: 'Rahul Kumar',
          created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 3,
          booking_date: '2024-01-30',
          time_slot: '9:00 AM - 12:00 PM',
          purpose: 'Community Meeting',
          guest_count: 50,
          status: 'rejected',
          booker_name: 'Anjali Patel',
          created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        },
      ];
      setBookings(mockBookings);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(day);
    }
    
    return days;
  };

  const getDateStatus = (day: number | null) => {
    if (!day) return null;
    
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const booking = bookings.find(b => b.booking_date === dateStr);
    
    if (booking) {
      if (booking.status === 'approved') return 'booked';
      if (booking.status === 'pending') return 'pending';
    }
    
    const today = new Date();
    const cellDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    
    if (cellDate < today) return 'past';
    return 'available';
  };

  const handleDateClick = (day: number | null) => {
    if (!day) return;
    // Handle date selection logic here
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(prev.getMonth() - 1);
      } else {
        newMonth.setMonth(prev.getMonth() + 1);
      }
      return newMonth;
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleBookingSubmit = async (bookingData: any) => {
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      });

      if (response.ok) {
        await fetchBookings();
        alert('Booking submitted successfully!');
      } else {
        alert('Failed to submit booking. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting booking:', error);
      alert('Failed to submit booking. Please try again.');
    }
  };

  return (
    <BackgroundWrapper>
      <div className="min-h-screen pb-20">
        <TopHeader title="Hall Booking" />
        
        <div className="px-4 py-6 space-y-6">
          {/* Calendar */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">
                {currentMonth.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => navigateMonth('prev')}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  ←
                </button>
                <button
                  onClick={() => navigateMonth('next')}
                  className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  →
                </button>
              </div>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 mb-4">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-500">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {generateCalendarDays().map((day, index) => {
                const status = getDateStatus(day);
                
                return (
                  <button
                    key={index}
                    onClick={() => handleDateClick(day)}
                    disabled={!day || status === 'past'}
                    className={`aspect-square p-2 text-sm rounded-lg transition-all ${
                      !day 
                        ? '' 
                        : status === 'past'
                        ? 'text-gray-300 cursor-not-allowed'
                        : status === 'booked'
                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                        : status === 'pending'
                        ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex justify-center space-x-6 mt-6 text-xs">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-100 rounded"></div>
                <span className="text-gray-600">Available</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-100 rounded"></div>
                <span className="text-gray-600">Pending</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-100 rounded"></div>
                <span className="text-gray-600">Booked</span>
              </div>
            </div>
          </div>

          {/* My Bookings */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-white/20">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">My Bookings</h3>
            
            <div className="space-y-4">
              {loading ? (
                // Loading skeleton
                Array.from({ length: 2 }).map((_, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-xl animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                  </div>
                ))
              ) : bookings.filter(b => b.booker_name === user?.name).length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <CalendarIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <p className="text-gray-600">You haven't made any bookings yet.</p>
                </div>
              ) : (
                bookings
                  .filter(booking => booking.booker_name === user?.name)
                  .map((booking) => {
                    const StatusIcon = statusConfig[booking.status].icon;
                    
                    return (
                      <div key={booking.id} className="p-4 border border-gray-200 rounded-xl">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-900">{booking.purpose}</h4>
                          <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs border ${statusConfig[booking.status].color}`}>
                            <StatusIcon className="w-3 h-3" />
                            <span>{statusConfig[booking.status].label}</span>
                          </div>
                        </div>
                        
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center space-x-2">
                            <CalendarIcon className="w-4 h-4" />
                            <span>{formatDate(booking.booking_date)}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4" />
                            <span>{booking.time_slot}</span>
                          </div>
                          {booking.guest_count && (
                            <div className="flex items-center space-x-2">
                              <Users className="w-4 h-4" />
                              <span>{booking.guest_count} guests</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          {/* Book Hall Button */}
          <button 
            onClick={() => setShowBookingModal(true)}
            className="fixed bottom-24 right-4 w-14 h-14 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-all duration-200 transform hover:scale-110"
          >
            <Plus className="w-6 h-6" />
          </button>

          {/* Booking Modal */}
          <BookingModal
            isOpen={showBookingModal}
            onClose={() => setShowBookingModal(false)}
            onSubmit={handleBookingSubmit}
          />
        </div>

        <BottomNavigation />
      </div>
    </BackgroundWrapper>
  );
}
