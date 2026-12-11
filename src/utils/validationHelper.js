class AppError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function sanitizeText(value) {
  if (value === undefined || value === null) return null;
  return String(value).trim();
}

function requireNonEmpty(value, fieldLabel) {
  const cleaned = sanitizeText(value);
  if (!cleaned) {
    throw new AppError(400, `${fieldLabel} wajib diisi`);
  }
  return cleaned;
}

function parseNonNegativeInt(value, fieldLabel, allowZero = true) {
  const num = Number(value);
  if (!Number.isInteger(num) || Number.isNaN(num)) {
    throw new AppError(400, `${fieldLabel} harus berupa angka bulat valid`);
  }
  if (allowZero ? num < 0 : num <= 0) {
    throw new AppError(
      400,
      allowZero ? `${fieldLabel} tidak boleh negatif` : `${fieldLabel} harus lebih dari 0`
    );
  }
  return num;
}

function validateDateRange(borrowDateStr, returnDateStr) {
  const borrowDate = new Date(borrowDateStr);
  const returnDate = new Date(returnDateStr);
  if (Number.isNaN(borrowDate.getTime()) || Number.isNaN(returnDate.getTime())) {
    throw new AppError(400, 'Format tanggal pinjam atau tanggal kembali tidak valid');
  }
  if (returnDate < borrowDate) {
    throw new AppError(400, 'Tanggal kembali tidak boleh lebih awal dari tanggal pinjam');
  }
}

module.exports = {
  AppError,
  isValidEmail,
  sanitizeText,
  requireNonEmpty,
  parseNonNegativeInt,
  validateDateRange,
};