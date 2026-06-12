import Appointment from '../models/Appointment.js';
import User from '../models/User.js';
import Doctor from '../models/Doctor.js';

export const bookAppointment = async (req, res) => {
  try {
    const { doctorId, department, date, timeSlot, symptoms, consultationType } = req.body;
    
    // Validate doctor
    const doctorUser = await User.findById(doctorId);
    if (!doctorUser || doctorUser.role !== 'doctor') {
      return res.status(404).json({ success: false, message: 'Doctor not found or invalid' });
    }

    // Check slot availability
    const existing = await Appointment.findOne({ doctorId, date, timeSlot, status: { $in: ['pending', 'confirmed'] } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'This time slot is already booked for this doctor.' });
    }

    // Generate room ID for video consult
    const roomId = consultationType === 'video' ? `telehealth-${Math.random().toString(36).substr(2, 9)}` : '';

    const appt = await Appointment.create({
      patientId: req.user._id,
      patientName: req.user.name,
      doctorId,
      doctorName: doctorUser.name,
      department,
      date,
      timeSlot,
      symptoms: symptoms || '',
      consultationType: consultationType || 'in-person',
      roomId,
      status: 'pending'
    });

    res.status(201).json({ success: true, message: 'Appointment booked successfully.', data: appt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAppointments = async (req, res) => {
  try {
    const { role, _id: userId } = req.user;
    let query = {};

    if (role === 'patient') {
      query.patientId = userId;
    } else if (role === 'doctor') {
      query.doctorId = userId;
    }

    // Admin, Receptionist, Nurse etc. can view all appointments
    const appointments = await Appointment.find(query);
    
    // Sort by date (descending for completed/cancelled, ascending for pending)
    appointments.sort((a, b) => new Date(a.date + ' ' + a.timeSlot.split(' - ')[0]) - new Date(b.date + ' ' + b.timeSlot.split(' - ')[0]));

    res.status(200).json({ success: true, count: appointments.length, data: appointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const appt = await Appointment.findById(id);
    if (!appt) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    const updated = await Appointment.findByIdAndUpdate(id, { status }, { new: true });
    res.status(200).json({ success: true, message: `Appointment status updated to ${status}.`, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const rescheduleAppointment = async (req, res) => {
  try {
    const { date, timeSlot } = req.body;
    const { id } = req.params;

    const appt = await Appointment.findById(id);
    if (!appt) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    // Check slot availability for other bookings
    const existing = await Appointment.findOne({ 
      doctorId: appt.doctorId, 
      date, 
      timeSlot, 
      _id: { $ne: id }, 
      status: { $in: ['pending', 'confirmed'] } 
    });
    
    if (existing) {
      return res.status(400).json({ success: false, message: 'This slot is already booked for this doctor.' });
    }

    const updated = await Appointment.findByIdAndUpdate(id, { 
      date, 
      timeSlot,
      status: 'rescheduled'
    }, { new: true });

    res.status(200).json({ success: true, message: 'Appointment rescheduled successfully.', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
