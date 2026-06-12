import Medicine from '../models/Medicine.js';

export const getMedicines = async (req, res) => {
  try {
    const { search, category } = req.query;
    const medicines = await Medicine.find({});

    let filtered = medicines;
    if (category) {
      filtered = filtered.filter(med => med.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const term = search.toLowerCase();
      filtered = filtered.filter(med => 
        med.name.toLowerCase().includes(term) || 
        med.genericName.toLowerCase().includes(term)
      );
    }

    res.status(200).json({ success: true, count: filtered.length, data: filtered });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addMedicine = async (req, res) => {
  try {
    const { name, genericName, category, stock, unitPrice, supplier, expiryDate, shelfLocation } = req.body;

    const med = await Medicine.create({
      name,
      genericName,
      category,
      stock: Number(stock) || 0,
      unitPrice: Number(unitPrice),
      supplier: supplier || 'Global Pharma Corp',
      expiryDate,
      shelfLocation: shelfLocation || 'A-1'
    });

    res.status(201).json({ success: true, message: 'Medicine added to inventory.', data: med });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMedicineStock = async (req, res) => {
  try {
    const { stockChange } = req.body; // Positive to restock, negative to dispense
    const { id } = req.params;

    const med = await Medicine.findById(id);
    if (!med) {
      return res.status(404).json({ success: false, message: 'Medicine not found' });
    }

    const newStock = Math.max(0, med.stock + Number(stockChange));
    const updated = await Medicine.findByIdAndUpdate(id, { stock: newStock }, { new: true });

    res.status(200).json({ success: true, message: 'Stock updated successfully.', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getInventoryStats = async (req, res) => {
  try {
    const medicines = await Medicine.find({});
    
    // Count alerts
    const lowStock = medicines.filter(med => med.stock < 10);
    const expiringSoon = medicines.filter(med => {
      const exp = new Date(med.expiryDate);
      const diffTime = exp - new Date();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 && diffDays <= 180; // Expires in next 6 months
    });

    res.status(200).json({
      success: true,
      stats: {
        totalMedicines: medicines.length,
        lowStockCount: lowStock.length,
        expiringSoonCount: expiringSoon.length,
        lowStockItems: lowStock,
        expiringSoonItems: expiringSoon
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
