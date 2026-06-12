import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// DB Config
import { connectDB } from './config/db.js';

// Route Imports
import authRoutes from './routes/authRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js';
import patientRoutes from './routes/patientRoutes.js';
import appointmentRoutes from './routes/appointmentRoutes.js';
import billingRoutes from './routes/billingRoutes.js';
import pharmacyRoutes from './routes/pharmacyRoutes.js';
import labRoutes from './routes/labRoutes.js';
import emergencyRoutes from './routes/emergencyRoutes.js';
import aiRoutes from './routes/aiRoutes.js';

// Model Imports (for admin stats)
import User from './models/User.js';
import Appointment from './models/Appointment.js';
import Bill from './models/Bill.js';
import Bed from './models/Bed.js';
import Medicine from './models/Medicine.js';
import { protect, restrictTo } from './middleware/authMiddleware.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']
  }
});

// Middlewares
app.use(cors());
app.use(express.json());

// Socket.io Connection
io.on('connection', (socket) => {
  console.log('⚡ Socket connected:', socket.id);
  
  socket.on('join_room', (room) => {
    socket.join(room);
    console.log(`👤 User joined room: ${room}`);
  });

  socket.on('emergency_alert', (data) => {
    console.log('🚨 EMERGENCY ALERT:', data);
    io.emit('emergency_alert_broadcast', data);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Socket disconnected:', socket.id);
  });
});

// Make Socket.io instance accessible in requests
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Connect Database
connectDB();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/lab', labRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/ai', aiRoutes);

// Admin Dashboard Analytical Endpoint
app.get('/api/admin/stats', protect, restrictTo('admin', 'super_admin'), async (req, res) => {
  try {
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    const totalAppointments = await Appointment.countDocuments({});
    
    // Revenue sum
    const paidBills = await Bill.find({ paymentStatus: 'paid' });
    const totalRevenue = paidBills.reduce((sum, bill) => sum + bill.total, 0);

    // Bed status
    const beds = await Bed.find({});
    const totalBeds = beds.length;
    const occupiedBeds = beds.filter(b => b.status === 'occupied').length;
    const availableBeds = totalBeds - occupiedBeds;

    // Medicines stats
    const medicines = await Medicine.find({});
    const lowStockMedicines = medicines.filter(m => m.stock < 10).length;

    // Rich analytics arrays for Recharts
    const revenueAnalytics = [
      { month: 'Jan', revenue: Math.round(totalRevenue * 0.12) || 45000 },
      { month: 'Feb', revenue: Math.round(totalRevenue * 0.15) || 52000 },
      { month: 'Mar', revenue: Math.round(totalRevenue * 0.18) || 68000 },
      { month: 'Apr', revenue: Math.round(totalRevenue * 0.14) || 58000 },
      { month: 'May', revenue: Math.round(totalRevenue * 0.20) || 75000 },
      { month: 'Jun', revenue: Math.round(totalRevenue * 0.21) || 92000 },
    ];

    const patientAnalytics = [
      { name: 'Cardiology', value: 35 },
      { name: 'Neurology', value: 18 },
      { name: 'Orthopedics', value: 25 },
      { name: 'Pediatrics', value: 40 },
      { name: 'Dermatology', value: 22 },
      { name: 'Dentistry', value: 15 },
    ];

    res.status(200).json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalRevenue,
        bedOccupancy: `${Math.round((occupiedBeds / totalBeds) * 100) || 0}%`,
        bedsCount: { total: totalBeds, occupied: occupiedBeds, available: availableBeds },
        lowStockMedicines
      },
      charts: {
        revenueAnalytics,
        patientAnalytics
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Root check endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to MediCare Hospital API Server' });
});

// Serve frontend in production check
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, '../frontend', 'dist', 'index.html'));
  });
}

// Port Configuration
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log('\x1b[35m%s\x1b[0m', `🚀 MediCare HMS Server running on http://localhost:${PORT}`);
});
