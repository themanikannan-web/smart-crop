import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-cover bg-center bg-no-repeat bg-fixed relative"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=2940&auto=format&fit=crop')`
      }}
    >
      {/* Dark overlay for better contrast */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"></div>

      {/* Main Card Container */}
      <div className="w-full max-w-md h-[85vh] max-h-[850px] bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-white/60 relative z-10 flex flex-col">
        {children}
      </div>

      <p className="mt-6 text-white text-xs font-semibold tracking-wide opacity-90 z-10 drop-shadow-md">
        Powered by Smart Crop AI
      </p>
    </div>
  );
};