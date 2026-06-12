import LabReport from '../models/LabReport.js';
import User from '../models/User.js';

export const getLabReports = async (req, res) => {
  try {
    const { role, _id: userId } = req.user;
    let query = {};

    if (role === 'patient') {
      query.patientId = userId;
    }

    const reports = await LabReport.find(query);
    reports.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.status(200).json({ success: true, count: reports.length, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createLabReport = async (req, res) => {
  try {
    const { patientId, testName, parameters } = req.body;

    const patient = await User.findById(patientId);
    if (!patient) {
      return res.status(404).json({ success: false, message: 'Patient user not found' });
    }

    // Parameters structure expected: [{ parameter: String, referenceRange: String }]
    const initialResults = (parameters || []).map(p => ({
      parameter: p.parameter,
      value: 'Pending Analysis',
      referenceRange: p.referenceRange
    }));

    const report = await LabReport.create({
      patientId,
      patientName: patient.name,
      testName,
      sampleStatus: 'Collected',
      results: initialResults,
      technicianId: req.user._id,
      technicianName: req.user.name,
      status: 'pending'
    });

    res.status(201).json({ success: true, message: 'Lab report entry created, sample status: Collected.', data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateLabReportResult = async (req, res) => {
  try {
    const { resultsList, resultSummary } = req.body; // resultsList should be array of { parameter, value }
    const { id } = req.params;

    const report = await LabReport.findById(id);
    if (!report) {
      return res.status(404).json({ success: false, message: 'Lab report record not found' });
    }

    // Merge/update parameter values
    const updatedResults = report.results.map(r => {
      const match = (resultsList || []).find(item => item.parameter === r.parameter);
      return {
        parameter: r.parameter,
        value: match ? match.value : r.value,
        referenceRange: r.referenceRange
      };
    });

    const updated = await LabReport.findByIdAndUpdate(id, {
      results: updatedResults,
      resultSummary: resultSummary || report.resultSummary,
      sampleStatus: 'Completed',
      status: 'completed'
    }, { new: true });

    res.status(200).json({ success: true, message: 'Lab test results updated successfully.', data: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
