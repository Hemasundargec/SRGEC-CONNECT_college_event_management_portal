const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const db = require('../models/db');

// Middlewares
const { protect, adminOnly, optionalAuth } = require('../middleware/authMiddleware');

// Controllers
const {
  registerStudent,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getStudents
} = require('../controllers/authController');

const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleSaveEvent
} = require('../controllers/eventController');

const {
  registerForEvent,
  cancelRegistration,
  getMyRegistrations,
  getAllRegistrations,
  approveRegistration,
  rejectRegistration,
  scanAttendanceQR,
  exportRegistrations
} = require('../controllers/registrationController');

const {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement
} = require('../controllers/announcementController');

const {
  getResults,
  publishResult,
  deleteResult
} = require('../controllers/resultController');

const {
  getDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  getContacts,
  addContact,
  updateContact,
  deleteContact
} = require('../controllers/coordinatorController');

const {
  getAdminStats,
  getStudentStats,
  markNotificationsRead
} = require('../controllers/dashboardController');


// ==========================================
// AUTHENTICATION ROUTES
// ==========================================
router.post('/auth/register', registerStudent);
router.post('/auth/login', loginUser);
router.get('/auth/profile', protect, getUserProfile);
router.put('/auth/profile', protect, updateUserProfile);
router.get('/auth/students', protect, adminOnly, getStudents);

// ==========================================
// EVENT MANAGEMENT ROUTES
// ==========================================
router.get('/events', optionalAuth, getEvents);
router.get('/events/:id', optionalAuth, getEventById);
router.post('/events', protect, adminOnly, upload.single('poster'), createEvent);
router.put('/events/:id', protect, adminOnly, upload.single('poster'), updateEvent);
router.delete('/events/:id', protect, adminOnly, deleteEvent);
router.post('/events/:id/save', protect, toggleSaveEvent);

// ==========================================
// REGISTRATION ROUTES
// ==========================================
router.post('/registrations', protect, registerForEvent);
router.delete('/registrations/:id', protect, cancelRegistration);
router.get('/registrations/my', protect, getMyRegistrations);
router.get('/registrations', protect, adminOnly, getAllRegistrations);
router.put('/registrations/:id/approve', protect, adminOnly, approveRegistration);
router.put('/registrations/:id/reject', protect, adminOnly, rejectRegistration);
router.post('/registrations/scan', protect, adminOnly, scanAttendanceQR);
router.get('/registrations/export', protect, adminOnly, exportRegistrations);

// ==========================================
// ANNOUNCEMENT ROUTES
// ==========================================
router.get('/announcements', getAnnouncements);
router.post('/announcements', protect, adminOnly, createAnnouncement);
router.delete('/announcements/:id', protect, adminOnly, deleteAnnouncement);

// ==========================================
// RESULTS ROUTES
// ==========================================
router.get('/results', getResults);
router.post('/results', protect, adminOnly, publishResult);
router.delete('/results/:id', protect, adminOnly, deleteResult);

// ==========================================
// DEPARTMENTS ROUTES
// ==========================================
router.get('/departments', getDepartments);
router.post('/departments', protect, adminOnly, addDepartment);
router.put('/departments/:id', protect, adminOnly, updateDepartment);
router.delete('/departments/:id', protect, adminOnly, deleteDepartment);

// ==========================================
// CONTACT / COORDINATOR ROUTES
// ==========================================
router.get('/contacts', getContacts);
router.post('/contacts', protect, adminOnly, addContact);
router.put('/contacts/:id', protect, adminOnly, updateContact);
router.delete('/contacts/:id', protect, adminOnly, deleteContact);

// ==========================================
// DASHBOARD & ANALYTICS ROUTES
// ==========================================
router.get('/dashboard/admin', protect, adminOnly, getAdminStats);
router.get('/dashboard/student', protect, getStudentStats);
router.put('/dashboard/notifications/read', protect, markNotificationsRead);

// ==========================================
// GALLERY ROUTES (handled inline for simplicity)
// ==========================================
router.get('/gallery', (req, res) => {
  try {
    const list = db.gallery.find();
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching gallery' });
  }
});

router.post('/gallery', protect, adminOnly, upload.single('file'), async (req, res) => {
  try {
    const { title, category, type } = req.body;
    if (!title || !category || !type) {
      return res.status(400).json({ message: 'Title, category and type are required' });
    }

    let url = '';
    if (req.file) {
      url = `/uploads/${req.file.filename}`;
    } else if (req.body.url) {
      url = req.body.url;
    } else {
      return res.status(400).json({ message: 'File upload or URL is required' });
    }

    const newItem = await db.gallery.insertOne({
      title,
      category,
      type,
      url
    });
    res.status(201).json(newItem);
  } catch (error) {
    console.error('Gallery add error:', error);
    res.status(500).json({ message: 'Server error saving gallery item' });
  }
});

router.delete('/gallery/:id', protect, adminOnly, async (req, res) => {
  try {
    const item = db.gallery.findOne({ id: req.params.id });
    if (!item) {
      return res.status(404).json({ message: 'Gallery item not found' });
    }
    await db.gallery.deleteOne({ id: req.params.id });
    res.json({ message: 'Gallery item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting gallery item' });
  }
});

module.exports = router;
