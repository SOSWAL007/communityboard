import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from '@getmocha/users-service/react';
import type { User, SocietySettings } from '@/shared/types';

interface SocietyContextValue {
  user: User | null;
  societySettings: SocietySettings | null;
  loading: boolean;
  updateUser: (userData: Partial<User>) => Promise<void>;
  updateSocietySettings: (settings: Partial<SocietySettings>) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const SocietyContext = createContext<SocietyContextValue | undefined>(undefined);

export function SocietyProvider({ children }: { children: ReactNode }) {
  const { user: mochaUser } = useAuth();
  const [user, setUser] = useState<User | null>(null);
  const [societySettings, setSocietySettings] = useState<SocietySettings | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async () => {
    if (!mochaUser) {
      setUser(null);
      setSocietySettings(null);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/users/me');
      const data = await response.json();
      
      if (data.societyUser) {
        setUser(data.societyUser);
        
        // Fetch society settings if user has a society code
        if (data.societyUser.society_code) {
          const settingsResponse = await fetch(`/api/society/${data.societyUser.society_code}`);
          if (settingsResponse.ok) {
            const settings = await settingsResponse.json();
            setSocietySettings(settings);
          }
        }
      } else {
        setUser(null);
        setSocietySettings(null);
      }
    } catch (error) {
      console.error('Failed to fetch user data:', error);
      setUser(null);
      setSocietySettings(null);
    } finally {
      setLoading(false);
    }
  };

  const updateUser = async (userData: Partial<User>) => {
    try {
      // If user doesn't exist, create new user, otherwise update
      const endpoint = user ? '/api/users/me' : '/api/users';
      const method = user ? 'PUT' : 'POST';
      
      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const updatedUser = await response.json();
        setUser(updatedUser);
        
        // If society code changed, fetch new society settings
        if (userData.society_code && userData.society_code !== user?.society_code) {
          const settingsResponse = await fetch(`/api/society/${userData.society_code}`);
          if (settingsResponse.ok) {
            const settings = await settingsResponse.json();
            setSocietySettings(settings);
          }
        }
      }
    } catch (error) {
      console.error('Failed to update user:', error);
      throw error;
    }
  };

  const updateSocietySettings = async (settingsData: Partial<SocietySettings>) => {
    if (!user?.society_code) return;

    try {
      const response = await fetch(`/api/society/${user.society_code}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settingsData),
      });

      if (response.ok) {
        const updatedSettings = await response.json();
        setSocietySettings(updatedSettings);
      }
    } catch (error) {
      console.error('Failed to update society settings:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [mochaUser]);

  const value: SocietyContextValue = {
    user,
    societySettings,
    loading,
    updateUser,
    updateSocietySettings,
    refreshUserData: fetchUserData,
  };

  return (
    <SocietyContext.Provider value={value}>
      {children}
    </SocietyContext.Provider>
  );
}

export function useSociety() {
  const context = useContext(SocietyContext);
  if (context === undefined) {
    throw new Error('useSociety must be used within a SocietyProvider');
  }
  return context;
}
