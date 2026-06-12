import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback_secret_key_12345', {
    expiresIn: '30d',
  });
};

export const register = async (req, res) => {
  try {
    const { name, email, password, phone, role, additionalData } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    // Hash password manually to work across both Mongoose and JSON DB fallbacks
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      role: role || 'patient',
    });

    // Create additional profile based on role
    if (newUser.role === 'patient') {
      const dob = additionalData?.dateOfBirth || '1990-01-01';
      const gender = additionalData?.gender || 'Male';
      const bloodGroup = additionalData?.bloodGroup || 'O+';
      const address = additionalData?.address || '';
      
      await Patient.create({
        userId: newUser._id,
        dateOfBirth: dob,
        gender,
        bloodGroup,
        address,
        allergies: additionalData?.allergies || [],
        emergencyContact: additionalData?.emergencyContact || { name: '', phone: '', relation: '' }
      });
    } else if (newUser.role === 'doctor') {
      await Doctor.create({
        userId: newUser._id,
        specialty: additionalData?.specialty || 'General Physician',
        qualification: additionalData?.qualification || 'MBBS',
        experience: additionalData?.experience || 5,
        fee: additionalData?.fee || 500,
        roomNumber: additionalData?.roomNumber || '101',
        department: additionalData?.department || 'Emergency Care',
      });
    }

    const token = signToken(newUser._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        is2faEnabled: newUser.is2faEnabled,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Handshake check for 2FA
    if (user.is2faEnabled) {
      return res.status(200).json({
        success: true,
        require2FA: true,
        userId: user._id,
      });
    }

    const token = signToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verify2FA = async (req, res) => {
  try {
    const { userId, token: userToken } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Mock 2FA: in demo verification, accept code '123456' as valid
    if (userToken === '123456') {
      const token = signToken(user._id);
      return res.status(200).json({
        success: true,
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        },
      });
    }

    return res.status(400).json({ success: false, message: 'Invalid 2FA code. Hint: Use 123456 for testing.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const toggle2FA = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const updated = await User.findByIdAndUpdate(req.user._id, {
      is2faEnabled: !user.is2faEnabled,
      twoFactorSecret: !user.is2faEnabled ? 'MOCK_SECRET_XYZ' : ''
    }, { new: true });

    res.status(200).json({
      success: true,
      is2faEnabled: updated.is2faEnabled,
      message: updated.is2faEnabled ? '2FA enabled. Use 123456 for next logins.' : '2FA disabled successfully.'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    let profileData = {};
    if (user.role === 'patient') {
      profileData = await Patient.findOne({ userId: user._id }) || {};
    } else if (user.role === 'doctor') {
      profileData = await Doctor.findOne({ userId: user._id }) || {};
    }

    res.status(200).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        is2faEnabled: user.is2faEnabled,
        profileData
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
