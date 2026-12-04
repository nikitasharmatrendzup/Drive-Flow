import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCustomers = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const filter = { role: 'customer' };

  if (status && ['Active', 'Inactive'].includes(status)) {
    filter.status = status;
  }

  if (search && typeof search === 'string') {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { email: { $regex: escaped, $options: 'i' } },
      { phone: { $regex: escaped, $options: 'i' } },
    ];
  }

  const customers = await User.find(filter).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: customers.length,
    customers,
  });
});

export const updateCustomerStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const customer = await User.findOne({ _id: req.params.id, role: 'customer' });

  if (!customer) {
    throw new AppError('Customer not found.', 404);
  }

  customer.status = status;
  await customer.save();

  res.status(200).json({
    success: true,
    customer,
  });
});
