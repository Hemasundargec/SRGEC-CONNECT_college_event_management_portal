const db = require('../models/db');
const path = require('path');
const fs = require('fs');

// @desc    Get all events (filtered or search)
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res) => {
  try {
    const { department, category, search, status } = req.query;
    let events = db.events.find();

    // 1. Filter by Department
    if (department && department !== 'All') {
      events = events.filter(e => e.department.toLowerCase() === department.toLowerCase());
    }

    // 2. Filter by Category
    if (category && category !== 'All') {
      events = events.filter(e => e.category.toLowerCase() === category.toLowerCase());
    }

    // 3. Filter by Status
    if (status && status !== 'All') {
      events = events.filter(e => e.status.toLowerCase() === status.toLowerCase());
    }

    // 4. Search Filter (by Event Name, Coordinator, Description, Venue)
    if (search) {
      const queryStr = search.toLowerCase();
      events = events.filter(e => 
        e.name.toLowerCase().includes(queryStr) ||
        e.description.toLowerCase().includes(queryStr) ||
        e.coordinatorName.toLowerCase().includes(queryStr) ||
        e.venue.toLowerCase().includes(queryStr)
      );
    }

    // Sort by date ascending (soonest first)
    events.sort((a, b) => new Date(a.date) - new Date(b.date));

    res.json(events);
  } catch (error) {
    console.error('Fetch events error:', error);
    res.status(500).json({ message: 'Server error fetching events' });
  }
};

// @desc    Get single event by ID
// @route   GET /api/events/:id
// @access  Public
const getEventById = async (req, res) => {
  try {
    const event = db.events.findOne({ id: req.params.id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching event details' });
  }
};

// @desc    Create a new event
// @route   POST /api/events
// @access  Private (Admin Only)
const createEvent = async (req, res) => {
  try {
    const {
      name,
      department,
      category,
      description,
      rules,
      eligibility,
      date,
      time,
      venue,
      maxTeamSize,
      registrationDeadline,
      coordinatorName,
      coordinatorEmail,
      coordinatorPhone,
      prizes
    } = req.body;

    if (!name || !department || !category || !description || !date || !time || !venue || !registrationDeadline || !coordinatorName || !coordinatorEmail || !coordinatorPhone) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    // Handle poster image
    let posterImage = 'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1000'; // Default placeholder
    if (req.file) {
      // Return local server upload path
      posterImage = `/uploads/${req.file.filename}`;
    } else if (req.body.posterImage) {
      posterImage = req.body.posterImage;
    }

    const newEvent = await db.events.insertOne({
      name,
      department,
      category,
      description,
      rules: rules || '',
      eligibility: eligibility || '',
      date,
      time,
      venue,
      maxTeamSize: parseInt(maxTeamSize) || 1,
      registrationDeadline,
      coordinatorName,
      coordinatorEmail,
      coordinatorPhone,
      posterImage,
      prizes: prizes || '',
      status: 'upcoming' // Default status
    });

    res.status(201).json(newEvent);
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ message: 'Server error creating event' });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private (Admin Only)
const updateEvent = async (req, res) => {
  try {
    const event = db.events.findOne({ id: req.params.id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const updates = { ...req.body };

    // Convert team size if sent
    if (updates.maxTeamSize) {
      updates.maxTeamSize = parseInt(updates.maxTeamSize);
    }

    // Handle uploaded file
    if (req.file) {
      // If there was an old uploaded file, delete it optionally (let's keep it simple and just set the new one)
      updates.posterImage = `/uploads/${req.file.filename}`;
    }

    const updatedEvent = await db.events.updateOne({ id: req.params.id }, updates);
    res.json(updatedEvent);
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Server error updating event' });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private (Admin Only)
const deleteEvent = async (req, res) => {
  try {
    const event = db.events.findOne({ id: req.params.id });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Delete event
    await db.events.deleteOne({ id: req.params.id });

    // Also clean up registrations for this event
    await db.registrations.deleteMany({ eventId: req.params.id });

    res.json({ message: 'Event and associated registrations deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Server error deleting event' });
  }
};

// @desc    Save or unsave event in student favorites
// @route   POST /api/events/:id/save
// @access  Private
const toggleSaveEvent = async (req, res) => {
  try {
    const eventId = req.params.id;
    const user = db.users.findOne({ id: req.user.id });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let savedEvents = user.savedEvents || [];
    const index = savedEvents.indexOf(eventId);

    let message = '';
    if (index > -1) {
      // Remove
      savedEvents.splice(index, 1);
      message = 'Event unsaved successfully';
    } else {
      // Add
      savedEvents.push(eventId);
      message = 'Event saved successfully';
    }

    await db.users.updateOne({ id: req.user.id }, { savedEvents });
    res.json({ message, savedEvents });
  } catch (error) {
    console.error('Toggle save event error:', error);
    res.status(500).json({ message: 'Server error toggle saving event' });
  }
};

module.exports = {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  toggleSaveEvent
};
