import React from 'react';

interface ParkBackgroundProps {
  children: React.ReactNode;
}

export const ParkBackground: React.FC<ParkBackgroundProps> = ({ children }) => {
  return (
    <div className="park-illustrated-bg relative min-h-dvh w-full overflow-hidden bg-cover bg-center bg-no-repeat flex flex-col">
      {/* Foreground Content */}
      <div className="relative z-10 flex-1 flex flex-col w-full">
        {children}
      </div>
    </div>
  );
};
