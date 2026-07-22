const db = require('../models/db');

// @desc    Get all results
// @route   GET /api/results
// @access  Public
const getResults = async (req, res) => {
  try {
    const list = db.results.find();
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching results' });
  }
};

// @desc    Publish event results
// @route   POST /api/results
// @access  Private (Admin Only)
const publishResult = async (req, res) => {
  const {
    eventId,
    winnerName,
    winnerRollNumber,
    winnerDept,
    runnerName,
    runnerRollNumber,
    runnerDept,
    prizeDetails,
    projectName
  } = req.body;

  if (!eventId || !winnerName || !winnerRollNumber || !winnerDept || !runnerName || !runnerRollNumber || !runnerDept) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const event = db.events.findOne({ id: eventId });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const newResult = await db.results.insertOne({
      eventId,
      eventName: event.name,
      winnerName,
      winnerRollNumber: winnerRollNumber.toUpperCase(),
      winnerDept,
      runnerName,
      runnerRollNumber: runnerRollNumber.toUpperCase(),
      runnerDept,
      prizeDetails: prizeDetails || event.prizes || 'Trophies and Certificates',
      projectName: projectName || 'N/A'
    });

    // Mark the event as completed
    await db.events.updateOne({ id: eventId }, { status: 'completed' });

    // Notify registered students about published results
    const registrations = db.registrations.find({ eventId });
    for (const reg of registrations) {
      await db.notifications.insertOne({
        userId: reg.studentId,
        title: 'Results Published!',
        message: `Results for ${event.name} are out. Check if you won!`,
        read: false
      });

      // Generate a digital certificate record for participating student if approved and attended
      if (reg.status === 'approved' || reg.attendance) {
        const certificateId = `CERT-${event.department}-${Math.floor(100000 + Math.random() * 900000)}`;
        await db.certificates.insertOne({
          certificateId,
          studentId: reg.studentId,
          studentName: reg.studentName,
          rollNumber: reg.members && reg.members[0] ? reg.members[0].rollNumber : '',
          eventName: event.name,
          date: event.date,
          department: event.department,
          type: 'Participation'
        });
      }
    }

    res.status(201).json(newResult);
  } catch (error) {
    console.error('Publish result error:', error);
    res.status(500).json({ message: 'Server error publishing results' });
  }
};

// @desc    Delete result
// @route   DELETE /api/results/:id
// @access  Private (Admin Only)
const deleteResult = async (req, res) => {
  try {
    const result = db.results.findOne({ id: req.params.id });
    if (!result) {
      return res.status(404).json({ message: 'Result not found' });
    }

    await db.results.deleteOne({ id: req.params.id });
    res.json({ message: 'Result deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting result' });
  }
};

module.exports = {
  getResults,
  publishResult,
  deleteResult
};
