const db = require('../models/db');

// @desc    Get all announcements
// @route   GET /api/announcements
// @access  Public
const getAnnouncements = async (req, res) => {
  try {
    const list = db.announcements.find();
    // Sort announcements by newest first
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching announcements' });
  }
};

// @desc    Create a new announcement
// @route   POST /api/announcements
// @access  Private (Admin Only)
const createAnnouncement = async (req, res) => {
  const { title, content, department } = req.body;

  if (!title || !content || !department) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const newAnnouncement = await db.announcements.insertOne({
      title,
      content,
      department,
      date: new Date().toISOString()
    });

    // Notify all students in the database
    const students = db.users.find({ role: 'student' });
    for (const student of students) {
      await db.notifications.insertOne({
        userId: student.id,
        title: 'New Announcement',
        message: `[${department}] ${title}: ${content.substring(0, 50)}...`,
        read: false
      });
    }

    res.status(201).json(newAnnouncement);
  } catch (error) {
    console.error('Create announcement error:', error);
    res.status(500).json({ message: 'Server error creating announcement' });
  }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Private (Admin Only)
const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = db.announcements.findOne({ id: req.params.id });
    if (!announcement) {
      return res.status(404).json({ message: 'Announcement not found' });
    }

    await db.announcements.deleteOne({ id: req.params.id });
    res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting announcement' });
  }
};

module.exports = {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement
};
