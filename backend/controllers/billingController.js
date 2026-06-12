import Bill from '../models/Bill.js';
import User from '../models/User.js';

export const generateBill = async (req, res) => {
  try {
    const { patientId, items, discount } = req.body;

    const patient = await User.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient not found' });
    }

    // Calculate subtotal
    let subtotal = 0;
    const computedItems = items.map(item => {
      const totalItem = (item.unitPrice || 0) * (item.quantity || 1);
      subtotal += totalItem;
      return {
        description: item.description,
        quantity: item.quantity || 1,
        unitPrice: item.unitPrice,
        total: totalItem
      };
    });

    const tax = Math.round(subtotal * 0.18); // 18% GST standard
    const finalTotal = subtotal + tax - (discount || 0);

    // Format invoice number
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const invoiceNumber = `INV-${new Date().getFullYear()}-${randomDigits}`;

    const newBill = await Bill.create({
      invoiceNumber,
      patientId,
      patientName: patient.name,
      items: computedItems,
      subtotal,
      discount: discount || 0,
      tax,
      total: finalTotal,
      paymentStatus: 'unpaid',
      paymentMethod: 'Unpaid'
    });

    res.status(201).json({ success: true, message: 'Invoice generated successfully.', data: newBill });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBills = async (req, res) => {
  try {
    const { role, _id: userId } = req.user;
    let query = {};

    if (role === 'patient') {
      query.patientId = userId;
    }

    const bills = await Bill.find(query);
    // Sort by latest invoice date
    bills.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({ success: true, count: bills.length, data: bills });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getBillById = async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill invoice not found' });
    }
    res.status(200).json({ success: true, data: bill });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const payBill = async (req, res) => {
  try {
    const { paymentMethod, transactionId } = req.body;
    const { id } = req.params;

    const bill = await Bill.findById(id);
    if (!bill) {
      return res.status(404).json({ success: false, message: 'Bill invoice not found' });
    }

    const updated = await Bill.findByIdAndUpdate(id, {
      paymentStatus: 'paid',
      paymentMethod: paymentMethod || 'Card',
      transactionId: transactionId || `TXN-${Math.random().toString(36).substr(2, 9).toUpperCase()}`
    }, { new: true });

    res.status(200).json({ success: true, message: 'Invoice paid successfully.', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
