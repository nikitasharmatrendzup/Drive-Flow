import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { bookingsApi, normalizeBooking } from '../api/client';
import { useAuth } from './AuthContext';

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);

  const refreshMyBookings = useCallback(async () => {
    if (!isAuthenticated) {
      setBookings([]);
      return [];
    }
    setLoading(true);
    try {
      const res = await bookingsApi.getMy();
      const normalized = (res.bookings || []).map(normalizeBooking);
      setBookings(normalized);
      return normalized;
    } catch (err) {
      console.error('Failed to fetch bookings:', err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.removeItem('driveflow_bookings');
    if (isAuthenticated) {
      refreshMyBookings();
    } else {
      setBookings([]);
    }
  }, [isAuthenticated, refreshMyBookings]);

  const checkAvailability = async (vehicleId, pickupDate, returnDate) => {
    return bookingsApi.checkAvailability({ vehicleId, pickupDate, returnDate });
  };

  const createBooking = async (bookingData) => {
    const res = await bookingsApi.create(bookingData);
    const created = normalizeBooking(res.booking);
    setBookings((prev) => [created, ...prev]);
    return created;
  };

  const cancelBooking = async (bookingId) => {
    const res = await bookingsApi.cancel(bookingId);
    const updated = normalizeBooking(res.booking);
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: updated.status } : b))
    );
    return updated;
  };

  const getUpcomingBookings = () => {
    return bookings.filter((b) => b.status === 'Upcoming');
  };

  const getCompletedBookings = () => {
    return bookings.filter((b) => b.status === 'Completed');
  };

  const getCancelledBookings = () => {
    return bookings.filter((b) => b.status === 'Cancelled');
  };

  const getBookingById = (bookingId) => {
    return bookings.find((b) => b.id === bookingId);
  };

  const value = {
    bookings,
    loading,
    refreshMyBookings,
    checkAvailability,
    createBooking,
    cancelBooking,
    getUpcomingBookings,
    getCompletedBookings,
    getCancelledBookings,
    getBookingById,
  };

  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (context === undefined) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};
