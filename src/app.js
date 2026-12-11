const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { AppError } = require('./utils/validationHelper');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/equipments', require('./routes/equipmentRoutes'));
app.use('/api/borrowings', require('./routes/borrowingRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));

app.use((err, req, res, next) => {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      data: null,
    });
  }

  return res.status(400).json({
    success: false,
    message: err.message || 'Terjadi kesalahan pada server',
    data: null,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`LabInventory API running on port ${PORT}`));