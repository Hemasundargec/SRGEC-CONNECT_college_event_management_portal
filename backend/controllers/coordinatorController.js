const db = require('../models/db');

// --- DEPARTMENT CRUD ---

// @desc    Get all departments
// @route   GET /api/departments
// @access  Public
const getDepartments = async (req, res) => {
  try {
    const list = db.departments.find();
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching departments' });
  }
};

// @desc    Add department
// @route   POST /api/departments
// @access  Private (Admin Only)
const addDepartment = async (req, res) => {
  const { code, name } = req.body;
  if (!code || !name) {
    return res.status(400).json({ message: 'Code and Name are required' });
  }

  try {
    const exists = db.departments.findOne({ code: code.toUpperCase() });
    if (exists) {
      return res.status(400).json({ message: 'Department code already exists' });
    }

    const newDept = await db.departments.insertOne({
      code: code.toUpperCase(),
      name
    });
    res.status(201).json(newDept);
  } catch (error) {
    res.status(500).json({ message: 'Server error adding department' });
  }
};

// @desc    Update department
// @route   PUT /api/departments/:id
// @access  Private (Admin Only)
const updateDepartment = async (req, res) => {
  const { code, name } = req.body;
  try {
    const dept = db.departments.findOne({ id: req.params.id });
    if (!dept) {
      return res.status(404).json({ message: 'Department not found' });
    }

    const updates = {};
    if (code) updates.code = code.toUpperCase();
    if (name) updates.name = name;

    const updated = await db.departments.updateOne({ id: req.params.id }, updates);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating department' });
  }
};

// @desc    Delete department
// @route   DELETE /api/departments/:id
// @access  Private (Admin Only)
const deleteDepartment = async (req, res) => {
  try {
    const dept = db.departments.findOne({ id: req.params.id });
    if (!dept) {
      return res.status(404).json({ message: 'Department not found' });
    }

    await db.departments.deleteOne({ id: req.params.id });
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting department' });
  }
};


// --- COORDINATOR CONTACT CRUD ---

// @desc    Get all contact coordinators
// @route   GET /api/contacts
// @access  Public
const getContacts = async (req, res) => {
  try {
    const list = db.contacts.find();
    res.json(list);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching contact list' });
  }
};

// @desc    Add contact coordinator
// @route   POST /api/contacts
// @access  Private (Admin Only)
const addContact = async (req, res) => {
  const { department, facultyCoordinator, studentCoordinator, phone, email, officeLocation } = req.body;
  if (!department || !facultyCoordinator || !phone || !email) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  try {
    const newContact = await db.contacts.insertOne({
      department,
      facultyCoordinator,
      studentCoordinator: studentCoordinator || '',
      phone,
      email,
      officeLocation: officeLocation || ''
    });
    res.status(201).json(newContact);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating contact' });
  }
};

// @desc    Update contact coordinator
// @route   PUT /api/contacts/:id
// @access  Private (Admin Only)
const updateContact = async (req, res) => {
  try {
    const contact = db.contacts.findOne({ id: req.params.id });
    if (!contact) {
      return res.status(404).json({ message: 'Contact record not found' });
    }

    const updated = await db.contacts.updateOne({ id: req.params.id }, req.body);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error updating contact' });
  }
};

// @desc    Delete contact coordinator
// @route   DELETE /api/contacts/:id
// @access  Private (Admin Only)
const deleteContact = async (req, res) => {
  try {
    const contact = db.contacts.findOne({ id: req.params.id });
    if (!contact) {
      return res.status(404).json({ message: 'Contact record not found' });
    }

    await db.contacts.deleteOne({ id: req.params.id });
    res.json({ message: 'Contact record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting contact' });
  }
};

module.exports = {
  getDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  getContacts,
  addContact,
  updateContact,
  deleteContact
};
