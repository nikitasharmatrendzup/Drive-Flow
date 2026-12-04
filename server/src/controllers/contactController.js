import { ContactMessage } from '../models/ContactMessage.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  const created = await ContactMessage.create({
    name,
    email,
    subject,
    message,
  });

  res.status(201).json({
    success: true,
    message: 'Message received. Our team will get back to you shortly.',
    contactMessage: created,
  });
});

export const getContactMessages = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && ['New', 'Read', 'Resolved'].includes(status)) {
    filter.status = status;
  }

  const messages = await ContactMessage.find(filter).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    count: messages.length,
    messages,
  });
});

export const updateContactMessageStatus = asyncHandler(async (req, res) => {
  const { status, adminNotes } = req.body;
  const contactMessage = await ContactMessage.findById(req.params.id);

  if (!contactMessage) {
    throw new AppError('Contact message not found.', 404);
  }

  if (status !== undefined) contactMessage.status = status;
  if (adminNotes !== undefined) contactMessage.adminNotes = adminNotes;

  await contactMessage.save();
  res.status(200).json({ success: true, contactMessage });
});
