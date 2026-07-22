const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../models/db');

// Helper to generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'campusconnect_secret_token_key_987654321', {
    expiresIn: '30d'
  });
};

// @desc    Register a new student
// @route   POST /api/auth/register
// @access  Public
const registerStudent = async (req, res) => {
  let { name, email, password, rollNumber, phone, department, year, section } = req.body;

  // Trim and standardize inputs to protect against copy-paste spaces
  if (email) email = email.trim();
  if (rollNumber) rollNumber = rollNumber.trim();
  if (phone) phone = phone.trim();

  if (!name || !email || !password || !rollNumber || !phone || !department || !year || !section) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address format.' });
  }

  // Validate phone format (exactly 10 digits, numeric only)
  const phoneRegex = /^\d{10}$/;
  if (!phoneRegex.test(phone)) {
    return res.status(400).json({ message: 'Phone number must contain only numbers and be exactly 10 digits.' });
  }

  try {
    // Check if email already exists
    const userExists = db.users.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Check if roll number already exists
    const rollExists = db.users.findOne({ rollNumber: rollNumber.toUpperCase() });
    if (rollExists) {
      return res.status(400).json({ message: 'User with this roll number already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user object
    const newStudent = await db.users.insertOne({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      rollNumber: rollNumber.toUpperCase(),
      phone,
      department,
      year,
      section,
      role: 'student', // Always default to student on public registration
      savedEvents: [],
      notifications: []
    });

    // Exclude password from response
    const { password: pw, ...studentData } = newStudent;

    res.status(201).json({
      ...studentData,
      token: generateToken(newStudent.id)
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  let { email, password } = req.body;

  // Trim credentials to prevent whitespace auth failures
  if (email) email = email.trim();
  if (password) password = password.trim();

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  try {
    const user = db.users.findOne({ email: email.toLowerCase() });

    if (user && (await bcrypt.compare(password, user.password))) {
      const { password: pw, ...userData } = user;
      res.json({
        ...userData,
        token: generateToken(user.id)
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = db.users.findOne({ id: req.user.id });
    if (user) {
      const { password, ...userData } = user;
      res.json(userData);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const user = db.users.findOne({ id: req.user.id });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const updates = {};
    if (req.body.name) updates.name = req.body.name;
    if (req.body.phone) updates.phone = req.body.phone;
    if (req.body.department) updates.department = req.body.department;
    if (req.body.year) updates.year = req.body.year;
    if (req.body.section) updates.section = req.body.section;

    if (req.body.password) {
      const salt = await bcrypt.genSalt(10);
      updates.password = await bcrypt.hash(req.body.password, salt);
    }

    const updatedUser = await db.users.updateOne({ id: req.user.id }, updates);
    const { password, ...userData } = updatedUser;

    res.json(userData);
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

// @desc    Get all students
// @route   GET /api/auth/students
// @access  Private (Admin Only)
const getStudents = async (req, res) => {
  try {
    const students = db.users.find({ role: 'student' });
    const studentsWithoutPasswords = students.map(({ password, ...rest }) => rest);
    res.json(studentsWithoutPasswords);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching students list' });
  }
};

module.exports = {
  registerStudent,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getStudents
};
