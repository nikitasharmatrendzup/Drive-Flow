import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { normalizeVehicle, vehiclesApi } from '../api/client';

const VehicleContext = createContext();

export const VEHICLE_CATEGORIES = ['Economy', 'Sedan', 'SUV', 'Luxury', 'Sports', 'Electric'];

export const VehicleProvider = ({ children }) => {
  const [vehicles, setVehicles] = useState([]);
  const [adminVehicles, setAdminVehicles] = useState([]);
  const [categories] = useState(VEHICLE_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshVehicles = useCallback(async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      const res = await vehiclesApi.list(params);
      const list = (res.vehicles || []).map(normalizeVehicle);
      if (Object.keys(params).length === 0) {
        setVehicles(list);
      }
      return list;
    } catch (err) {
      setError(err.message || 'Failed to load vehicles.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Clean up legacy mock keys
    localStorage.removeItem('driveflow_vehicles');
    localStorage.removeItem('driveflow_categories');
    refreshVehicles();
  }, [refreshVehicles]);

  const fetchVehicleById = useCallback(async (id) => {
    const res = await vehiclesApi.getById(id);
    return normalizeVehicle(res.vehicle);
  }, []);

  const fetchAdminVehicles = useCallback(async () => {
    const res = await vehiclesApi.listAdmin();
    const list = (res.vehicles || []).map(normalizeVehicle);
    setAdminVehicles(list);
    return list;
  }, []);

  const addVehicle = async (vehicleData) => {
    const res = await vehiclesApi.create(vehicleData);
    const created = normalizeVehicle(res.vehicle);
    setVehicles((prev) => [created, ...prev]);
    setAdminVehicles((prev) => [created, ...prev]);
    return created;
  };

  const updateVehicle = async (id, updatedData) => {
    const res = await vehiclesApi.update(id, updatedData);
    const updated = normalizeVehicle(res.vehicle);
    setVehicles((prev) => {
      if (!updated.isActive) {
        return prev.filter((v) => v.id !== updated.id);
      }
      const exists = prev.some((v) => v.id === updated.id);
      return exists
        ? prev.map((v) => (v.id === updated.id ? updated : v))
        : [updated, ...prev];
    });
    setAdminVehicles((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
    return updated;
  };

  const deleteVehicle = async (id) => {
    const res = await vehiclesApi.remove(id);
    if (res.vehicle) {
      const archived = normalizeVehicle(res.vehicle);
      setVehicles((prev) => prev.filter((v) => v.id !== id));
      setAdminVehicles((prev) => prev.map((v) => (v.id === id ? archived : v)));
    } else {
      setVehicles((prev) => prev.filter((v) => v.id !== id));
      setAdminVehicles((prev) => prev.filter((v) => v.id !== id));
    }
    return res;
  };

  const value = {
    vehicles,
    adminVehicles,
    categories,
    loading,
    error,
    refreshVehicles,
    fetchVehicleById,
    fetchAdminVehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
  };

  return (
    <VehicleContext.Provider value={value}>
      {children}
    </VehicleContext.Provider>
  );
};

export const useVehicle = () => {
  const context = useContext(VehicleContext);
  if (context === undefined) {
    throw new Error('useVehicle must be used within a VehicleProvider');
  }
  return context;
};
