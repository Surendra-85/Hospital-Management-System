import Doctor from '../models/Doctor.js';
import User from '../models/User.js';

export const getAllDoctors = async (req, res) => {
  try {
    const { specialty, search } = req.query;
    
    // Fetch all doctor details
    const doctors = await Doctor.find({});
    
    // Enrich doctors with user details (name, email, phone)
    const enrichedDoctors = [];
    for (let doc of doctors) {
      const user = await User.findById(doc.userId);
      if (user) {
        enrichedDoctors.push({
          _id: doc._id,
          userId: doc.userId,
          name: user.name,
          email: user.email,
          phone: user.phone,
          specialty: doc.specialty,
          qualification: doc.qualification,
          experience: doc.experience,
          fee: doc.fee,
          roomNumber: doc.roomNumber,
          department: doc.department,
          ratings: doc.ratings,
          availability: doc.availability,
        });
      }
    }

    // Apply filters in code to ensure full compatibility with JSON DB mode
    let filtered = enrichedDoctors;
    if (specialty) {
      filtered = filtered.filter(doc => doc.specialty.toLowerCase() === specialty.toLowerCase());
    }
    if (search) {
      const term = search.toLowerCase();
      filtered = filtered.filter(doc => 
        doc.name.toLowerCase().includes(term) || 
        doc.specialty.toLowerCase().includes(term) ||
        doc.department.toLowerCase().includes(term)
      );
    }

    res.status(200).json({ success: true, count: filtered.length, data: filtered });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDoctorById = async (req, res) => {
  try {
    const doc = await Doctor.findById(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Doctor record not found' });
    }

    const user = await User.findById(doc.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Doctor user profile not found' });
    }

    res.status(200).json({
      success: true,
      data: {
        _id: doc._id,
        userId: doc.userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        specialty: doc.specialty,
        qualification: doc.qualification,
        experience: doc.experience,
        fee: doc.fee,
        roomNumber: doc.roomNumber,
        department: doc.department,
        ratings: doc.ratings,
        availability: doc.availability,
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateDoctorProfile = async (req, res) => {
  try {
    const { specialty, qualification, experience, fee, roomNumber, department, availability } = req.body;
    
    // Find doctor by userId
    const doc = await Doctor.findOne({ userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Doctor record not found' });
    }

    const updatedDoc = await Doctor.findByIdAndUpdate(doc._id, {
      specialty: specialty || doc.specialty,
      qualification: qualification || doc.qualification,
      experience: experience || doc.experience,
      fee: fee || doc.fee,
      roomNumber: roomNumber || doc.roomNumber,
      department: department || doc.department,
      availability: availability || doc.availability,
    }, { new: true });

    res.status(200).json({ success: true, data: updatedDoc });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
