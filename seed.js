// seed.js
const bcrypt = require('bcryptjs');
const pool = require('./src/config/db');

async function seed() {
  const adminPass = await bcrypt.hash('admin123', 10);
  const mhsPass = await bcrypt.hash('mhs123', 10);

  await pool.query(
    `INSERT IGNORE INTO users (name, nim, email, password_hash, role) VALUES
     ('Admin Lab', NULL, 'admin@gmail.com', ?, 'Admin'),
     ('Ramdania Syafitriani', '20240140205', 'rmdaniaaa@gmail.com', ?, 'Mahasiswa')`,
    [adminPass, mhsPass]
  );

  await pool.query(
    `INSERT IGNORE INTO lab_categories (name, description) VALUES
     ('Jaringan Komputer', 'Router, switch, kabel UTP, dan perangkat jaringan'),
     ('Mikrokontroler & IoT', 'Arduino, ESP32, sensor, dan modul komunikasi'),
     ('Instrumentasi Elektronik', 'Multimeter, osiloskop, dan power supply')`
  );

  const [cats] = await pool.query('SELECT id, name FROM lab_categories');
  const netId = cats.find((c) => c.name.includes('Jaringan'))?.id || 1;
  const iotId = cats.find((c) => c.name.includes('IoT'))?.id || 1;
  const elId = cats.find((c) => c.name.includes('Elektronik'))?.id || 1;

  await pool.query(
    `INSERT IGNORE INTO equipments (category_id, name, serial_number, description, total_stock, available_stock, \`condition\`) VALUES
     (?, 'Router Cisco 2900', 'CSC-2900-01', 'Router lab jaringan untuk praktik routing & VLAN', 5, 5, 'Baik'),
     (?, 'ESP32 DevKit V1', 'ESP32-014', 'Mikrokontroler Wi-Fi & Bluetooth untuk proyek IoT', 10, 10, 'Baik'),
     (?, 'Digital Multimeter Fluke', 'FLK-87V-03', 'Pengukur tegangan, arus, dan resistansi presisi', 4, 4, 'Baik')`,
    [netId, iotId, elId]
  );

  console.log('Seed selesai!');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});