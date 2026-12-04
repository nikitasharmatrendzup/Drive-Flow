import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';

/**
 * Evaluates express-validator rules and returns a 400 error if validation fails.
 */
export const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => err.msg);
    return next(new AppError(formatted[0] || 'Validation failed.', 400));
  }
  return next();
};

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * Strips keys starting with '$', containing '.', or targeting object prototypes
 * to guard against NoSQL injection and prototype pollution.
 */
const stripDollarKeys = (value) => {
  if (Array.isArray(value)) {
    return value.map(stripDollarKeys);
  }
  if (value && typeof value === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.') || UNSAFE_KEYS.has(key)) continue;
      clean[key] = stripDollarKeys(val);
    }
    return clean;
  }
  return value;
};

export const sanitizeRequest = (req, _res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = stripDollarKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    for (const key of Object.keys(req.query)) {
      if (key.startsWith('$') || key.includes('.') || UNSAFE_KEYS.has(key)) {
        delete req.query[key];
      }
    }
  }
  if (req.params && typeof req.params === 'object') {
    for (const key of Object.keys(req.params)) {
      if (key.startsWith('$') || key.includes('.') || UNSAFE_KEYS.has(key)) {
        delete req.params[key];
      }
    }
  }
  next();
};
