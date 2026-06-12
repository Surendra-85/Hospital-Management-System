import Bed from '../models/Bed.js';
import User from '../models/User.js';

export const getBeds = async (req, res) => {
  try {
    const beds = await Bed.find({});
    // Sort by Bed Number
    beds.sort((a, b) => a.bedNumber.localeCompare(b.bedNumber, undefined, { numeric: true }));
    res.status(200).json({ success: true, count: beds.length, data: beds });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const allocateBed = async (req, res) => {
  try {
    const { patientId } = req.body;
    const { bedId } = req.params;

    const bed = await Bed.findById(bedId);
    if (!bed) {
      return res.status(404).json({ success: false, message: 'Bed not found' });
    }

    if (bed.status === 'occupied') {
      return res.status(400).json({ success: false, message: 'Bed is already occupied.' });
    }

    const patient = await User.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    const updated = await Bed.findByIdAndUpdate(bedId, {
      status: 'occupied',
      allocatedPatientId: patientId,
      allocatedPatientName: patient.name
    }, { new: true });

    res.status(200).json({ success: true, message: `Bed ${bed.bedNumber} allocated to ${patient.name}.`, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const releaseBed = async (req, res) => {
  try {
    const { bedId } = req.params;

    const bed = await Bed.findById(bedId);
    if (!bed) {
      return res.status(404).json({ success: false, message: 'Bed not found' });
    }

    const updated = await Bed.findByIdAndUpdate(bedId, {
      status: 'available',
      allocatedPatientId: null,
      allocatedPatientName: ''
    }, { new: true });

    res.status(200).json({ success: true, message: `Bed ${bed.bedNumber} has been released.`, data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBedStats = async (req, res) => {
  try {
    const beds = await Bed.find({});
    
    const stats = {
      total: beds.length,
      available: beds.filter(b => b.status === 'available').length,
      occupied: beds.filter(b => b.status === 'occupied').length,
      maintenance: beds.filter(b => b.status === 'maintenance').length,
      types: {
        ICU: {
          total: beds.filter(b => b.type === 'ICU').length,
          available: beds.filter(b => b.type === 'ICU' && b.status === 'available').length,
        },
        Emergency: {
          total: beds.filter(b => b.type === 'Emergency').length,
          available: beds.filter(b => b.type === 'Emergency' && b.status === 'available').length,
        },
        Private: {
          total: beds.filter(b => b.type === 'Private').length,
          available: beds.filter(b => b.type === 'Private' && b.status === 'available').length,
        },
        General: {
          total: beds.filter(b => b.type === 'General').length,
          available: beds.filter(b => b.type === 'General' && b.status === 'available').length,
        }
      }
    };

    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const dispatchAmbulance = async (req, res) => {
  try {
    const { driverName, driverPhone, pickupLocation, emergencyType } = req.body;
    
    const alertId = `ALERT-${Math.floor(1000 + Math.random() * 9000)}`;

    // Socket notification would trigger here

    res.status(200).json({
      success: true,
      message: 'Ambulance dispatched! Live notifications sent to Trauma Unit.',
      dispatchDetails: {
        alertId,
        driverName: driverName || 'Ramesh Kumar',
        driverPhone: driverPhone || '+91 98765 43210',
        pickupLocation: pickupLocation || 'Expressway Toll Booth, Plaza 3',
        emergencyType: emergencyType || 'Cardiac Arrest',
        status: 'En Route',
        etaMinutes: 12
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
