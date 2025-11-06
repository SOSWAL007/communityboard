import { ReactNode } from 'react';
import { useSociety } from '@/react-app/context/SocietyContext';

interface BackgroundWrapperProps {
  children: ReactNode;
  className?: string;
}

export default function BackgroundWrapper({ children, className = '' }: BackgroundWrapperProps) {
  const { societySettings } = useSociety();

  const backgroundStyle = {
    backgroundImage: `url(${societySettings?.background_image || 'https://mocha-cdn.com/01995d9a-dc2a-7eed-9a4b-40bf6996e45e/society-background.jpg'})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };

  const overlayStyle = {
    backgroundColor: `rgba(0, 0, 0, ${(societySettings?.background_dim || 30) / 100})`,
    backdropFilter: `blur(${societySettings?.background_blur || 5}px)`,
  };

  return (
    <div 
      className={`min-h-screen ${className}`}
      style={backgroundStyle}
    >
      <div 
        className="absolute inset-0 z-0"
        style={overlayStyle}
      />
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
