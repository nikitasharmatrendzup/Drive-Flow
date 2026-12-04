import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { settingsApi } from '../api/client';

const DEFAULT_SETTINGS = {
  siteName: 'DriveFlow',
  currency: 'USD',
  currencySymbol: '$',
  taxRate: 10,
  maintenanceMode: false,
};

const SettingsContext = createContext();

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await settingsApi.get();
      if (res.settings) {
        setSettings(res.settings);
      }
    } catch {
      // Keep default settings if server is temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  const updateSettings = async (payload) => {
    const res = await settingsApi.update(payload);
    if (res.settings) {
      setSettings(res.settings);
    }
    return res.settings;
  };

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
