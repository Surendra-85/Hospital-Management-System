import Patient from '../models/Patient.js';
import User from '../models/User.js';
import MedicalRecord from '../models/MedicalRecord.js';
import Prescription from '../models/Prescription.js';
import Bill from '../models/Bill.js';

export const getAllPatients = async (req, res) => {
  try {
    const patients = await Patient.find({});
    const enrichedPatients = [];
    
    for (let p of patients) {
      const user = await User.findById(p.userId);
      if (user) {
        enrichedPatients.push({
          _id: p._id,
          userId: p.userId,
          name: user.name,
          email: user.email,
          phone: user.phone,
          dateOfBirth: p.dateOfBirth,
          gender: p.gender,
          bloodGroup: p.bloodGroup,
          allergies: p.allergies,
          address: p.address,
        });
      }
    }
    
    res.status(200).json({ success: true, count: enrichedPatients.length, data: enrichedPatients });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    const user = await User.findById(patient.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Patient credentials record not found' });
    }

    // Fetch EMR records, prescriptions, and bills for this patient
    const records = await MedicalRecord.find({ patientId: patient.userId });
    const prescriptions = await Prescription.find({ patientId: patient.userId });
    const bills = await Bill.find({ patientId: patient.userId });

    res.status(200).json({
      success: true,
      data: {
        _id: patient._id,
        userId: patient.userId,
        name: user.name,
        email: user.email,
        phone: user.phone,
        dateOfBirth: patient.dateOfBirth,
        gender: patient.gender,
        bloodGroup: patient.bloodGroup,
        allergies: patient.allergies,
        address: patient.address,
        emergencyContact: patient.emergencyContact,
        medicalHistory: {
          records,
          prescriptions,
          bills
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePatientProfile = async (req, res) => {
  try {
    const { dateOfBirth, gender, bloodGroup, allergies, address, emergencyContact } = req.body;
    
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient profile not found' });
    }

    const updated = await Patient.findByIdAndUpdate(patient._id, {
      dateOfBirth: dateOfBirth || patient.dateOfBirth,
      gender: gender || patient.gender,
      bloodGroup: bloodGroup || patient.bloodGroup,
      allergies: allergies || patient.allergies,
      address: address || patient.address,
      emergencyContact: emergencyContact || patient.emergencyContact
    }, { new: true });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
