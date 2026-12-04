import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';

const formatUserResponse = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  driverLicense: user.driverLicense,
  role: user.role,
  status: user.status,
  createdAt: user.createdAt,
});

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone = '', driverLicense = '' } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    driverLicense,
    role: 'customer',
  });

  const token = generateToken(user);

  res.status(201).json({
    success: true,
    token,
    user: formatUserResponse(user),
  });
});

const authenticateWithCredentials = async (email, password, requiredRole = null) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (user.status !== 'Active') {
    throw new AppError('Your account is inactive. Please contact support.', 403);
  }

  if (requiredRole && user.role !== requiredRole) {
    throw new AppError('Unauthorized: administrator access required.', 403);
  }

  const token = generateToken(user);
  return { token, user: formatUserResponse(user) };
};

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const authData = await authenticateWithCredentials(email, password);
  res.status(200).json({ success: true, ...authData });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const authData = await authenticateWithCredentials(email, password, 'admin');
  res.status(200).json({ success: true, ...authData });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: formatUserResponse(req.user),
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, email, phone, driverLicense } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (email && email.toLowerCase() !== user.email) {
    const emailTaken = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } });
    if (emailTaken) {
      throw new AppError('That email address is already in use.', 409);
    }
    user.email = email;
  }

  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (driverLicense !== undefined) user.driverLicense = driverLicense;

  await user.save();

  res.status(200).json({
    success: true,
    user: formatUserResponse(user),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect.', 401);
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});
