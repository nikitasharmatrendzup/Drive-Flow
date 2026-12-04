import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import {
  bookingsApi,
  contactApi,
  couponsApi,
  customersApi,
  normalizeBooking,
  settingsApi,
} from '../api/client';
import { useAuth } from './AuthContext';

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const { isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [adminBookings, setAdminBookings] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);

  useEffect(() => {
    localStorage.removeItem('driveflow_customers');
    localStorage.removeItem('driveflow_coupons');
  }, []);

  const fetchStats = useCallback(async () => {
    if (!isAdmin) return null;
    const res = await settingsApi.getDashboardStats();
    setStats(res.stats);
    return res.stats;
  }, [isAdmin]);

  const fetchAdminBookings = useCallback(
    async (status = '') => {
      if (!isAdmin) return [];
      const res = await bookingsApi.listAdmin(status);
      const list = (res.bookings || []).map(normalizeBooking);
      setAdminBookings(list);
      return list;
    },
    [isAdmin]
  );

  const updateBookingStatus = async (id, status) => {
    const res = await bookingsApi.updateStatus(id, status);
    const updated = normalizeBooking(res.booking);
    setAdminBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
    return updated;
  };

  const fetchCustomers = useCallback(
    async (params = {}) => {
      if (!isAdmin) return [];
      const res = await customersApi.listAdmin(params);
      setCustomers(res.customers || []);
      return res.customers || [];
    },
    [isAdmin]
  );

  const updateCustomerStatus = async (id, status) => {
    const res = await customersApi.updateStatus(id, status);
    const updated = res.customer;
    setCustomers((prev) => prev.map((c) => (c._id === id ? updated : c)));
    return updated;
  };

  const fetchCoupons = useCallback(async () => {
    if (!isAdmin) return [];
    const res = await couponsApi.listAdmin();
    setCoupons(res.coupons || []);
    return res.coupons || [];
  }, [isAdmin]);

  const createCoupon = async (payload) => {
    const res = await couponsApi.create(payload);
    setCoupons((prev) => [res.coupon, ...prev]);
    return res.coupon;
  };

  const updateCoupon = async (id, payload) => {
    const res = await couponsApi.update(id, payload);
    setCoupons((prev) => prev.map((c) => (c._id === id ? res.coupon : c)));
    return res.coupon;
  };

  const deleteCoupon = async (id) => {
    await couponsApi.remove(id);
    setCoupons((prev) => prev.filter((c) => c._id !== id));
  };

  const fetchContactMessages = useCallback(
    async (status = '') => {
      if (!isAdmin) return [];
      const res = await contactApi.listAdmin(status);
      setContactMessages(res.messages || []);
      return res.messages || [];
    },
    [isAdmin]
  );

  const updateContactMessage = async (id, payload) => {
    const res = await contactApi.updateStatus(id, payload);
    setContactMessages((prev) => prev.map((m) => (m._id === id ? res.contactMessage : m)));
    return res.contactMessage;
  };

  const value = {
    isAdmin,
    stats,
    adminBookings,
    customers,
    coupons,
    contactMessages,
    fetchStats,
    fetchAdminBookings,
    updateBookingStatus,
    fetchCustomers,
    updateCustomerStatus,
    fetchCoupons,
    createCoupon,
    updateCoupon,
    deleteCoupon,
    fetchContactMessages,
    updateContactMessage,
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
