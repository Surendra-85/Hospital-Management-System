import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../data');

// Ensure data folder exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Password hashing function
const hashPassword = async (pass) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(pass, salt);
};

const runSeeder = async () => {
  console.log('🌱 Starting Database Seeding with Hex IDs...');

  const defaultPasswordHash = await hashPassword('password123');

  // Users
  const users = [
    {
      _id: '60d5ec4b8f1b2c3a4f8b4567',
      name: 'Dr. Arthur Pendragon',
      email: 'admin@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 99999 88888',
      role: 'admin',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4568',
      name: 'Bruce Wayne',
      email: 'patient@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 88888 77777',
      role: 'patient',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4569',
      name: 'Diana Prince',
      email: 'diana@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 88888 66666',
      role: 'patient',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4570',
      name: 'Dr. Stephen Strange',
      email: 'doctor.neuro@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 77777 66666',
      role: 'doctor',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4571',
      name: 'Dr. Gregory House',
      email: 'doctor.cardio@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 77777 55555',
      role: 'doctor',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4572',
      name: 'Dr. Elizabeth Blackwell',
      email: 'blackwell@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 77777 44444',
      role: 'doctor',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4573',
      name: 'Pam Beesly',
      email: 'receptionist@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 66666 55555',
      role: 'receptionist',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4574',
      name: 'Florence Nightingale',
      email: 'nurse@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 55555 44444',
      role: 'nurse',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4575',
      name: 'Walter White',
      email: 'pharmacist@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 44444 33333',
      role: 'pharmacist',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4576',
      name: 'Barry Allen',
      email: 'labtech@medicare.com',
      password: defaultPasswordHash,
      phone: '+91 33333 22222',
      role: 'lab_technician',
      status: 'active',
      profileImage: '',
      is2faEnabled: false,
    }
  ];

  // Patients
  const patients = [
    {
      _id: '60d5ec4b8f1b2c3a4f8b4580',
      userId: '60d5ec4b8f1b2c3a4f8b4568',
      dateOfBirth: '1985-04-17',
      gender: 'Male',
      bloodGroup: 'O+',
      allergies: ['Penicillin', 'Sulfa'],
      address: '1007 Mountain Drive, Gotham City',
      emergencyContact: {
        name: 'Alfred Pennyworth',
        phone: '+91 11111 22222',
        relation: 'Guardian'
      }
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4581',
      userId: '60d5ec4b8f1b2c3a4f8b4569',
      dateOfBirth: '1992-08-25',
      gender: 'Female',
      bloodGroup: 'AB+',
      allergies: [],
      address: 'Themyscira Island Embassy, New Delhi',
      emergencyContact: {
        name: 'Hippolyta Prince',
        phone: '+91 11111 33333',
        relation: 'Mother'
      }
    }
  ];

  // Doctors
  const doctors = [
    {
      _id: '60d5ec4b8f1b2c3a4f8b4590',
      userId: '60d5ec4b8f1b2c3a4f8b4570',
      specialty: 'Neurosurgeon Specialist',
      qualification: 'MD, PhD in Neurology (Harvard)',
      experience: 12,
      fee: 1200,
      roomNumber: 'A-204 (Neurology Wing)',
      department: 'Neurology',
      ratings: 4.9,
      availability: ['09:00 AM - 11:00 AM', '11:00 AM - 01:00 PM', '03:00 PM - 05:00 PM']
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4591',
      userId: '60d5ec4b8f1b2c3a4f8b4571',
      specialty: 'Cardiologist consultant',
      qualification: 'MD in Cardiology (Johns Hopkins)',
      experience: 15,
      fee: 1500,
      roomNumber: 'C-101 (Cardiology Wing)',
      department: 'Cardiology',
      ratings: 4.8,
      availability: ['10:00 AM - 12:00 PM', '02:00 PM - 04:00 PM', '04:00 PM - 06:00 PM']
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4592',
      userId: '60d5ec4b8f1b2c3a4f8b4572',
      specialty: 'Pediatric Specialist',
      qualification: 'MBBS, MD in Pediatrics (Oxford)',
      experience: 8,
      fee: 800,
      roomNumber: 'P-112 (Pediatrics Wing)',
      department: 'Pediatrics',
      ratings: 4.7,
      availability: ['09:00 AM - 11:00 AM', '02:00 PM - 04:00 PM']
    }
  ];

  // Beds
  const beds = [
    { _id: '60d5ec4b8f1b2c3a4f8b4600', bedNumber: 'ICU-101', type: 'ICU', status: 'available', ward: 'ICU Ward A', allocatedPatientId: null, allocatedPatientName: '' },
    { _id: '60d5ec4b8f1b2c3a4f8b4601', bedNumber: 'ICU-102', type: 'ICU', status: 'occupied', ward: 'ICU Ward A', allocatedPatientId: '60d5ec4b8f1b2c3a4f8b4569', allocatedPatientName: 'Diana Prince' },
    { _id: '60d5ec4b8f1b2c3a4f8b4602', bedNumber: 'GEN-201', type: 'General', status: 'available', ward: 'General Ward B', allocatedPatientId: null, allocatedPatientName: '' },
    { _id: '60d5ec4b8f1b2c3a4f8b4603', bedNumber: 'GEN-202', type: 'General', status: 'available', ward: 'General Ward B', allocatedPatientId: null, allocatedPatientName: '' },
    { _id: '60d5ec4b8f1b2c3a4f8b4604', bedNumber: 'PVT-301', type: 'Private', status: 'available', ward: 'Deluxe Suite Wing C', allocatedPatientId: null, allocatedPatientName: '' },
    { _id: '60d5ec4b8f1b2c3a4f8b4605', bedNumber: 'PVT-302', type: 'Private', status: 'occupied', ward: 'Deluxe Suite Wing C', allocatedPatientId: '60d5ec4b8f1b2c3a4f8b4568', allocatedPatientName: 'Bruce Wayne' },
    { _id: '60d5ec4b8f1b2c3a4f8b4606', bedNumber: 'EMR-401', type: 'Emergency', status: 'available', ward: 'Trauma Unit', allocatedPatientId: null, allocatedPatientName: '' }
  ];

  // Medicines
  const medicines = [
    { _id: '60d5ec4b8f1b2c3a4f8b4610', name: 'Amoxicillin 500mg', genericName: 'Amoxicillin', category: 'Antibiotics', stock: 120, unitPrice: 15, supplier: 'AstraZeneca', expiryDate: '2027-12-30', shelfLocation: 'A-3' },
    { _id: '60d5ec4b8f1b2c3a4f8b4611', name: 'Atorvastatin 20mg', genericName: 'Atorvastatin', category: 'Cardiovascular', stock: 8, unitPrice: 24, supplier: 'Pfizer', expiryDate: '2026-10-15', shelfLocation: 'C-2' },
    { _id: '60d5ec4b8f1b2c3a4f8b4612', name: 'Ibuprofen 400mg', genericName: 'Ibuprofen', category: 'Analgesics', stock: 250, unitPrice: 8, supplier: 'GSK Pharma', expiryDate: '2028-04-22', shelfLocation: 'B-1' },
    { _id: '60d5ec4b8f1b2c3a4f8b4613', name: 'Metformin 850mg', genericName: 'Metformin Hydrochloride', category: 'Antidiabetic', stock: 5, unitPrice: 12, supplier: 'Merck Group', expiryDate: '2027-01-20', shelfLocation: 'D-4' },
    { _id: '60d5ec4b8f1b2c3a4f8b4614', name: 'Cetirizine 10mg', genericName: 'Cetirizine', category: 'Antihistamines', stock: 300, unitPrice: 5, supplier: 'Bayer', expiryDate: '2028-09-18', shelfLocation: 'E-1' }
  ];

  // Appointments
  const appointments = [
    {
      _id: '60d5ec4b8f1b2c3a4f8b4620',
      patientId: '60d5ec4b8f1b2c3a4f8b4568',
      patientName: 'Bruce Wayne',
      doctorId: '60d5ec4b8f1b2c3a4f8b4571',
      doctorName: 'Dr. Gregory House',
      department: 'Cardiology',
      date: '2026-06-15',
      timeSlot: '10:00 AM - 12:00 PM',
      symptoms: 'Mild chest heaviness after workouts.',
      status: 'confirmed',
      consultationType: 'in-person',
      roomId: ''
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4621',
      patientId: '60d5ec4b8f1b2c3a4f8b4569',
      patientName: 'Diana Prince',
      doctorId: '60d5ec4b8f1b2c3a4f8b4570',
      doctorName: 'Dr. Stephen Strange',
      department: 'Neurology',
      date: '2026-06-18',
      timeSlot: '11:00 AM - 01:00 PM',
      symptoms: 'Periodic migraine episodes and optical aura.',
      status: 'pending',
      consultationType: 'video',
      roomId: 'telehealth-strange-diana'
    }
  ];

  // Bills
  const bills = [
    {
      _id: '60d5ec4b8f1b2c3a4f8b4630',
      invoiceNumber: 'INV-2026-8941',
      patientId: '60d5ec4b8f1b2c3a4f8b4568',
      patientName: 'Bruce Wayne',
      items: [
        { description: 'Cardiology Specialist consultation fee', quantity: 1, unitPrice: 1500, total: 1500 },
        { description: 'ECG Electrocardiogram diagnostic panel', quantity: 1, unitPrice: 850, total: 850 }
      ],
      subtotal: 2350,
      discount: 200,
      tax: 423,
      total: 2573,
      paymentStatus: 'paid',
      paymentMethod: 'Credit Card',
      transactionId: 'TXN-9021481A'
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4631',
      invoiceNumber: 'INV-2026-3024',
      patientId: '60d5ec4b8f1b2c3a4f8b4569',
      patientName: 'Diana Prince',
      items: [
        { description: 'Neurology consult fee', quantity: 1, unitPrice: 1200, total: 1200 }
      ],
      subtotal: 1200,
      discount: 0,
      tax: 216,
      total: 1416,
      paymentStatus: 'unpaid',
      paymentMethod: 'Unpaid',
      transactionId: ''
    }
  ];

  // Prescriptions
  const prescriptions = [
    {
      _id: '60d5ec4b8f1b2c3a4f8b4640',
      appointmentId: '60d5ec4b8f1b2c3a4f8b4620',
      patientId: '60d5ec4b8f1b2c3a4f8b4568',
      patientName: 'Bruce Wayne',
      doctorId: '60d5ec4b8f1b2c3a4f8b4571',
      doctorName: 'Dr. Gregory House',
      diagnosis: 'Mild cardiovascular strain. Low LDL levels advised.',
      notes: 'Restrict intense heavy weight training for 2 weeks.',
      medicines: [
        { name: 'Atorvastatin 20mg', dosage: '0-0-1', frequency: 'Before Bed', duration: '30 Days' }
      ]
    }
  ];

  // Medical Records
  const medicalrecords = [
    {
      _id: '60d5ec4b8f1b2c3a4f8b4650',
      patientId: '60d5ec4b8f1b2c3a4f8b4568',
      patientName: 'Bruce Wayne',
      doctorId: '60d5ec4b8f1b2c3a4f8b4571',
      doctorName: 'Dr. Gregory House',
      recordType: 'Consultation',
      description: 'Patient complains of physical exhaustion. Checked ECG panel, shows minor sinus bradycardia.',
      vitals: {
        bloodPressure: '115/75',
        temperature: '98.4 F',
        heartRate: '58 bpm',
        weight: '85 kg'
      }
    }
  ];

  // Lab Reports
  const labreports = [
    {
      _id: '60d5ec4b8f1b2c3a4f8b4660',
      patientId: '60d5ec4b8f1b2c3a4f8b4568',
      patientName: 'Bruce Wayne',
      testName: 'Complete Lipid Panel',
      sampleStatus: 'Completed',
      resultSummary: 'Slightly high LDL, other values healthy.',
      results: [
        { parameter: 'Total Cholesterol', value: '210 mg/dL', referenceRange: '125 - 200 mg/dL' },
        { parameter: 'HDL Cholesterol', value: '55 mg/dL', referenceRange: '> 40 mg/dL' },
        { parameter: 'LDL Cholesterol', value: '135 mg/dL', referenceRange: '< 100 mg/dL' }
      ],
      technicianId: '60d5ec4b8f1b2c3a4f8b4576',
      technicianName: 'Barry Allen',
      status: 'completed'
    }
  ];

  // Notifications
  const notifications = [
    {
      _id: '60d5ec4b8f1b2c3a4f8b4670',
      userId: '60d5ec4b8f1b2c3a4f8b4567',
      title: 'Incoming Trauma Alert',
      message: 'Ambulance is dispatching a severe burn patient to emergency ward. ETA 10 mins.',
      read: false,
      type: 'emergency'
    },
    {
      _id: '60d5ec4b8f1b2c3a4f8b4671',
      userId: '60d5ec4b8f1b2c3a4f8b4568',
      title: 'Appointment Confirmed',
      message: 'Your checkup appointment with Dr. Gregory House is confirmed for June 15th.',
      read: false,
      type: 'info'
    }
  ];

  // 2. Dump directly to JSON files
  fs.writeFileSync(path.join(DATA_DIR, 'users.json'), JSON.stringify(users, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'patients.json'), JSON.stringify(patients, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'doctors.json'), JSON.stringify(doctors, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'beds.json'), JSON.stringify(beds, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'medicines.json'), JSON.stringify(medicines, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'appointments.json'), JSON.stringify(appointments, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'bills.json'), JSON.stringify(bills, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'prescriptions.json'), JSON.stringify(prescriptions, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'medicalrecords.json'), JSON.stringify(medicalrecords, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'labreports.json'), JSON.stringify(labreports, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'notifications.json'), JSON.stringify(notifications, null, 2));
  console.log('💾 Successfully wrote BSON-compliant mock data to local JSON DB.');

  // 3. Try to save to actual MongoDB Atlas if MONGO_URI is set
  const mongoURI = process.env.MONGO_URI;
  if (mongoURI) {
    try {
      await mongoose.connect(mongoURI);
      console.log('🔌 Connected to MongoDB Atlas for Seeding...');
      
      // Dynamic collection cleaning and inserting
      await mongoose.connection.db.dropDatabase();
      console.log('🗑️ Cleaned active database.');

      // Import models dynamically
      const UserModel = (await import('../models/User.js')).default;
      const PatientModel = (await import('../models/Patient.js')).default;
      const DoctorModel = (await import('../models/Doctor.js')).default;
      const BedModel = (await import('../models/Bed.js')).default;
      const MedicineModel = (await import('../models/Medicine.js')).default;
      const AppointmentModel = (await import('../models/Appointment.js')).default;
      const BillModel = (await import('../models/Bill.js')).default;
      const PrescriptionModel = (await import('../models/Prescription.js')).default;
      const MedicalRecordModel = (await import('../models/MedicalRecord.js')).default;
      const LabReportModel = (await import('../models/LabReport.js')).default;
      const NotificationModel = (await import('../models/Notification.js')).default;

      // Seed
      await UserModel.insertMany(users);
      await PatientModel.insertMany(patients);
      await DoctorModel.insertMany(doctors);
      await BedModel.insertMany(beds);
      await MedicineModel.insertMany(medicines);
      await AppointmentModel.insertMany(appointments);
      await BillModel.insertMany(bills);
      await PrescriptionModel.insertMany(prescriptions);
      await MedicalRecordModel.insertMany(medicalrecords);
      await LabReportModel.insertMany(labreports);
      await NotificationModel.insertMany(notifications);

      console.log('✅ Real MongoDB Atlas populated successfully with hex IDs!');
      await mongoose.disconnect();
    } catch (err) {
      console.log('⚠️ Failed seeding MongoDB Atlas directly:', err.message);
    }
  }

  console.log('🏁 Database Seeding Completed!');
  process.exit(0);
};

runSeeder();
