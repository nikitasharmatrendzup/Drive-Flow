import React from 'react';
import { Outlet } from 'react-router-dom';
import { AlertTriangle } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import { useSettings } from '../context/SettingsContext';

const Layout = () => {
  const { settings } = useSettings();

  return (
    <div className="flex flex-col" style={{ minHeight: '100vh' }}>
      <Navbar />
      {settings?.maintenanceMode && (
        <div
          style={{
            backgroundColor: '#101010',
            color: '#F4F4F2',
            borderBottom: '1px solid #252525',
            padding: '0.65rem 1rem',
            fontSize: '0.85rem',
            fontWeight: 500,
          }}
        >
          <div className="container flex items-center justify-center gap-2 text-center">
            <AlertTriangle size={16} />
            <span>
              {settings.siteName || 'DriveFlow'} is currently in maintenance mode. Browsing is available, and new bookings are temporarily paused.
            </span>
          </div>
        </div>
      )}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
