// src/utils/validators.ts

export const validateRequiredString = (value: string, fieldName: string, maxLength = 100): void => {
  if (!value || value.trim().length === 0) {
    throw new Error(`${fieldName} cannot be empty.`);
  }
  if (value.length > maxLength) {
    throw new Error(`${fieldName} cannot exceed ${maxLength} characters.`);
  }
};

export const validatePhoneNumber = (phone: string, fieldName = 'Phone Number'): void => {
  if (!phone || phone.trim() === '') {
    throw new Error(`${fieldName} is required.`);
  }
  
  const pkRegex = /^(\+92|0|92)?3[0-9]{2}[- ]?[0-9]{7}$/;
  
  // Remove spaces and dashes before testing
  const cleanPhone = phone.replace(/[\s\-]/g, '');
  
  if (!pkRegex.test(cleanPhone)) {
    throw new Error(`Invalid ${fieldName.toLowerCase()}. Use format +923123456789 or 03123456789.`);
  }
};

export const validateMoneyCents = (value: number, fieldName: string, allowZero = true): void => {
  if (!Number.isSafeInteger(value)) {
    throw new Error(`${fieldName} must be a safe integer.`);
  }
  if (value < 0) {
    throw new Error(`${fieldName} cannot be negative.`);
  }
  if (!allowZero && value === 0) {
    throw new Error(`${fieldName} must be greater than zero.`);
  }
};

export const validateDates = (checkIn: string, checkOut: string): void => {
  // Strict ISO-8601 Regex: YYYY-MM-DDTHH:mm:ss.sssZ
  const isoRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;
  
  if (!isoRegex.test(checkIn) || !isoRegex.test(checkOut)) {
    throw new Error('Dates must be in strict ISO-8601 UTC format.');
  }
  
  const inDate = new Date(checkIn).getTime();
  const outDate = new Date(checkOut).getTime();
  
  if (isNaN(inDate) || isNaN(outDate)) {
    throw new Error('Invalid date values.');
  }
  if (outDate <= inDate) {
    throw new Error('Check-out date must be after Check-in date.');
  }
};