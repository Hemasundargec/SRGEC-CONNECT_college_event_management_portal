const db = require('../models/db');
const qrcode = require('qrcode');
const { sendRegistrationEmail } = require('../services/emailService');
const XLSX = require('xlsx');

// @desc    Register for an event (Individual or Team)
// @route   POST /api/registrations
// @access  Private (Student Only)
const registerForEvent = async (req, res) => {
  const {
    eventId,
    type, // 'individual' or 'team'
    teamName,
    leaderName,
    leaderRollNumber,
    leaderEmail,
    leaderPhone,
    member2Name,
    member3Name,
    member4Name,
    department,
    year,
    section
  } = req.body;

  if (!eventId || !type) {
    return res.status(400).json({ message: 'Event ID and registration type are required' });
  }

  try {
    // 1. Check if event exists
    const event = db.events.findOne({ id: eventId });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // 2. Validate registration deadline
    const now = new Date();
    const deadline = new Date(event.registrationDeadline);
    if (now > deadline) {
      return res.status(400).json({ message: 'Registration deadline has passed for this event.' });
    }

    // 3. Prevent duplicate registration
    const existingRegistration = db.registrations.findOne({
      eventId,
      studentId: req.user.id
    });
    if (existingRegistration) {
      return res.status(400).json({ message: 'You have already registered for this event.' });
    }

    // 4. Input validations based on registration type
    let registrationData = {
      eventId,
      eventName: event.name,
      studentId: req.user.id,
      studentName: req.user.name,
      studentEmail: req.user.email,
      type,
      status: 'pending', // Default registration status
      attendance: false
    };

    if (type === 'individual') {
      if (!leaderRollNumber || !leaderPhone || !department || !year || !section) {
        return res.status(400).json({ message: 'All personal fields are required' });
      }
      registrationData.members = [{
        name: req.user.name,
        rollNumber: leaderRollNumber.toUpperCase(),
        email: req.user.email,
        phone: leaderPhone,
        department,
        year,
        section
      }];
    } else if (type === 'team') {
      if (!teamName || !leaderName || !leaderRollNumber || !leaderEmail || !leaderPhone || !department || !year || !section) {
        return res.status(400).json({ message: 'Team Name and Leader details are required' });
      }
      const members = [
        {
          name: leaderName,
          rollNumber: leaderRollNumber.toUpperCase(),
          email: leaderEmail,
          phone: leaderPhone,
          department,
          year,
          section
        }
      ];

      if (member2Name) members.push({ name: member2Name });
      if (member3Name) members.push({ name: member3Name });
      if (member4Name) members.push({ name: member4Name });

      if (members.length > event.maxTeamSize) {
        return res.status(400).json({ message: `Team size exceeds event limit of ${event.maxTeamSize}` });
      }

      registrationData.teamName = teamName;
      registrationData.members = members;
    } else {
      return res.status(400).json({ message: 'Invalid registration type' });
    }

    // 5. Generate auto unique Registration ID
    const randomSuffix = Math.floor(10000 + Math.random() * 90000); // 5 digits
    const registrationId = `REG-${new Date().getFullYear()}-${randomSuffix}`;
    registrationData.registrationId = registrationId;

    // 6. Generate QR Code
    // Content to encode: Registration ID, Student Name, Event Name, Department
    const qrContent = JSON.stringify({
      id: registrationId,
      studentName: req.user.name,
      eventName: event.name,
      department: event.department
    });

    const qrCodeDataUrl = await qrcode.toDataURL(qrContent);
    registrationData.qrCode = qrCodeDataUrl;

    // 7. Save into Database
    const savedReg = await db.registrations.insertOne(registrationData);

    // 8. Create notification for student
    await db.notifications.insertOne({
      userId: req.user.id,
      title: 'Registration Complete',
      message: `You registered successfully for ${event.name}. Registration ID: ${registrationId}`,
      read: false
    });

    // 9. Send Confirmation Email
    await sendRegistrationEmail({
      email: type === 'individual' ? req.user.email : leaderEmail,
      studentName: type === 'individual' ? req.user.name : leaderName,
      registrationId: registrationId,
      department: event.department,
      eventName: event.name,
      date: event.date,
      time: event.time,
      venue: event.venue,
      coordinatorName: event.coordinatorName,
      coordinatorPhone: event.coordinatorPhone
    });

    res.status(201).json(savedReg);
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during event registration' });
  }
};

// @desc    Cancel registration before deadline
// @route   DELETE /api/registrations/:id
// @access  Private (Student Only)
const cancelRegistration = async (req, res) => {
  try {
    const reg = db.registrations.findOne({ id: req.params.id });
    if (!reg) {
      return res.status(404).json({ message: 'Registration record not found' });
    }

    // Authorization check
    if (reg.studentId !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden. You do not own this registration.' });
    }

    const event = db.events.findOne({ id: reg.eventId });
    if (!event) {
      return res.status(404).json({ message: 'Associated event not found' });
    }

    // Check registration deadline
    const now = new Date();
    const deadline = new Date(event.registrationDeadline);
    if (now > deadline) {
      return res.status(400).json({ message: 'Cannot cancel registration after the registration deadline.' });
    }

    await db.registrations.deleteOne({ id: req.params.id });

    // Notify student
    await db.notifications.insertOne({
      userId: req.user.id,
      title: 'Registration Cancelled',
      message: `Your registration for ${event.name} has been cancelled successfully.`,
      read: false
    });

    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    console.error('Cancel registration error:', error);
    res.status(500).json({ message: 'Server error cancelling registration' });
  }
};

// @desc    Get student's own registrations
// @route   GET /api/registrations/my
// @access  Private (Student Only)
const getMyRegistrations = async (req, res) => {
  try {
    const list = db.registrations.find({ studentId: req.user.id });
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching registrations' });
  }
};

// @desc    Get all registrations
// @route   GET /api/registrations
// @access  Private (Admin Only)
const getAllRegistrations = async (req, res) => {
  try {
    const list = db.registrations.find();
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching all registrations' });
  }
};

// @desc    Approve registration status
// @route   PUT /api/registrations/:id/approve
// @access  Private (Admin Only)
const approveRegistration = async (req, res) => {
  try {
    const reg = db.registrations.findOne({ id: req.params.id });
    if (!reg) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    const updated = await db.registrations.updateOne({ id: req.params.id }, { status: 'approved' });

    // Notify student
    await db.notifications.insertOne({
      userId: reg.studentId,
      title: 'Registration Approved',
      message: `Your registration for ${reg.eventName} (ID: ${reg.registrationId}) has been approved by the Admin!`,
      read: false
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating registration status' });
  }
};

// @desc    Reject registration status
// @route   PUT /api/registrations/:id/reject
// @access  Private (Admin Only)
const rejectRegistration = async (req, res) => {
  try {
    const reg = db.registrations.findOne({ id: req.params.id });
    if (!reg) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    const updated = await db.registrations.updateOne({ id: req.params.id }, { status: 'rejected' });

    // Notify student
    await db.notifications.insertOne({
      userId: reg.studentId,
      title: 'Registration Rejected',
      message: `Your registration for ${reg.eventName} (ID: ${reg.registrationId}) was rejected. Please contact event coordinator.`,
      read: false
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating registration status' });
  }
};

// @desc    Scan QR code for attendance
// @route   POST /api/registrations/scan
// @access  Private (Admin Only)
const scanAttendanceQR = async (req, res) => {
  const { registrationId } = req.body;
  if (!registrationId) {
    return res.status(400).json({ message: 'Registration ID is required' });
  }

  try {
    const reg = db.registrations.findOne({ registrationId });
    if (!reg) {
      return res.status(404).json({ message: 'Registration not found matching this QR code' });
    }

    if (reg.attendance) {
      return res.status(200).json({
        message: 'Attendance already marked for this registration',
        registration: reg
      });
    }

    const updatedReg = await db.registrations.updateOne({ id: reg.id }, { attendance: true });

    // Notify student
    await db.notifications.insertOne({
      userId: reg.studentId,
      title: 'Attendance Marked',
      message: `Your attendance has been marked present at ${reg.eventName}.`,
      read: false
    });

    res.json({
      message: 'Attendance marked present successfully!',
      registration: updatedReg
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error marking attendance' });
  }
};

// @desc    Export registrations to CSV or Excel
// @route   GET /api/registrations/export
// @access  Private (Admin Only)
const exportRegistrations = async (req, res) => {
  try {
    const { format, eventId } = req.query;
    let registrations = db.registrations.find();

    if (eventId) {
      registrations = registrations.filter(r => r.eventId === eventId);
    }

    // Flatten registrations for export representation
    const exportData = registrations.map((r, idx) => {
      const leader = r.members && r.members[0] ? r.members[0] : {};
      return {
        'S.No': idx + 1,
        'Registration ID': r.registrationId,
        'Event Name': r.eventName,
        'Registration Type': r.type,
        'Team Name': r.teamName || 'N/A',
        'Student Name (Leader)': r.studentName,
        'Roll Number': leader.rollNumber || 'N/A',
        'Email': r.studentEmail,
        'Phone': leader.phone || 'N/A',
        'Department': leader.department || 'N/A',
        'Year': leader.year || 'N/A',
        'Section': leader.section || 'N/A',
        'Status': r.status,
        'Attendance': r.attendance ? 'Present' : 'Absent',
        'Registration Date': new Date(r.createdAt).toLocaleDateString()
      };
    });

    if (format === 'csv') {
      if (exportData.length === 0) {
        res.setHeader('Content-Type', 'text/csv');
        return res.send('No registrations found');
      }
      const headers = Object.keys(exportData[0]).join(',');
      const rows = exportData.map(row => 
        Object.values(row).map(val => `"${val.toString().replace(/"/g, '""')}"`).join(',')
      ).join('\n');

      res.setHeader('Content-Disposition', 'attachment; filename="registrations_report.csv"');
      res.setHeader('Content-Type', 'text/csv');
      return res.status(200).send(`${headers}\n${rows}`);
    } else {
      // Default to Excel
      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Registrations');
      
      const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'buffer' });
      
      res.setHeader('Content-Disposition', 'attachment; filename="registrations_report.xlsx"');
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      return res.status(200).send(buffer);
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({ message: 'Server error generating export report' });
  }
};

module.exports = {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getAllRegistrations,
  approveRegistration,
  rejectRegistration,
  scanAttendanceQR,
  exportRegistrations
};
