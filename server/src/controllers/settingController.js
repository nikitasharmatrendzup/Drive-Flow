import { Booking } from '../models/Booking.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { Setting } from '../models/Setting.js';
import { User } from '../models/User.js';
import { Vehicle } from '../models/Vehicle.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { roundUSD } from '../utils/pricing.js';

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await Setting.getSingleton();
  res.status(200).json({ success: true, settings });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await Setting.getSingleton();
  const { siteName, taxRate, maintenanceMode } = req.body;

  if (siteName !== undefined) settings.siteName = siteName;
  if (taxRate !== undefined) settings.taxRate = Number(taxRate);
  if (maintenanceMode !== undefined) settings.maintenanceMode = Boolean(maintenanceMode);

  // Enforce USD as the platform currency
  settings.currency = 'USD';
  settings.currencySymbol = '$';

  await settings.save();
  res.status(200).json({ success: true, settings });
});

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalVehicles,
    totalCustomers,
    totalBookings,
    upcomingBookings,
    completedBookings,
    cancelledBookings,
    unreadMessages,
    revenueAgg,
    recentBookings,
  ] = await Promise.all([
    Vehicle.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'customer' }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'Upcoming' }),
    Booking.countDocuments({ status: 'Completed' }),
    Booking.countDocuments({ status: 'Cancelled' }),
    ContactMessage.countDocuments({ status: 'New' }),
    Booking.aggregate([
      { $match: { status: { $in: ['Upcoming', 'Completed'] } } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]),
    Booking.find()
      .populate('vehicle', 'name category pricePerDay')
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const totalRevenue = roundUSD(revenueAgg[0]?.totalRevenue || 0);

  res.status(200).json({
    success: true,
    stats: {
      currency: 'USD',
      totalVehicles,
      totalCustomers,
      totalBookings,
      upcomingBookings,
      completedBookings,
      cancelledBookings,
      unreadMessages,
      totalRevenue,
      recentBookings,
    },
  });
});
