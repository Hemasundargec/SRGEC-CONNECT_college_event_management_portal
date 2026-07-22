const db = require('../models/db');

// @desc    Get Admin Dashboard Analytics
// @route   GET /api/dashboard/admin
// @access  Private (Admin Only)
const getAdminStats = async (req, res) => {
  try {
    const events = db.events.find();
    const registrations = db.registrations.find();
    const departments = db.departments.find();
    const students = db.users.find({ role: 'student' });
    const announcements = db.announcements.find();

    const totalEvents = events.length;
    const totalRegistrations = registrations.length;
    const totalDepartments = departments.length;
    const totalStudents = students.length;

    // Upcoming & Completed Events
    const upcomingEvents = events.filter(e => e.status === 'upcoming').length;
    const completedEvents = events.filter(e => e.status === 'completed').length;

    // Today's Registrations
    const todayStr = new Date().toDateString();
    const todaysRegistrations = registrations.filter(r => 
      new Date(r.createdAt).toDateString() === todayStr
    ).length;

    // Recent Activity (Latest 8 registrations)
    const recentActivity = [...registrations]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8)
      .map(r => ({
        id: r.id,
        studentName: r.studentName,
        eventName: r.eventName,
        type: r.type,
        status: r.status,
        createdAt: r.createdAt
      }));

    // Chart Data 1: Department-wise Registrations
    // Map event ID to its department for faster lookup
    const eventDeptMap = {};
    events.forEach(e => {
      eventDeptMap[e.id] = e.department;
    });

    const deptRegistrations = {};
    departments.forEach(d => {
      deptRegistrations[d.code] = 0;
    });

    registrations.forEach(r => {
      const dept = eventDeptMap[r.eventId] || 'Other';
      deptRegistrations[dept] = (deptRegistrations[dept] || 0) + 1;
    });

    const deptChartData = Object.keys(deptRegistrations).map(dept => ({
      name: dept,
      value: deptRegistrations[dept]
    }));

    // Chart Data 2: Category-wise registrations
    const categoryRegistrations = {};
    registrations.forEach(r => {
      const event = events.find(e => e.id === r.eventId);
      if (event) {
        categoryRegistrations[event.category] = (categoryRegistrations[event.category] || 0) + 1;
      }
    });
    const categoryChartData = Object.keys(categoryRegistrations).map(cat => ({
      name: cat,
      value: categoryRegistrations[cat]
    }));

    // Chart Data 3: Daily Registration Trend (Past 7 days)
    const dailyTrend = {};
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyTrend[dateStr] = 0;
    }

    registrations.forEach(r => {
      const dateStr = new Date(r.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dailyTrend[dateStr] !== undefined) {
        dailyTrend[dateStr]++;
      }
    });

    const trendChartData = Object.keys(dailyTrend).map(date => ({
      date,
      Registrations: dailyTrend[date]
    }));

    res.json({
      metrics: {
        totalEvents,
        totalRegistrations,
        todaysRegistrations,
        upcomingEvents,
        completedEvents,
        totalDepartments,
        totalStudents,
        announcementsCount: announcements.length
      },
      charts: {
        departmentWise: deptChartData,
        categoryWise: categoryChartData,
        dailyTrend: trendChartData
      },
      recentActivity
    });
  } catch (error) {
    console.error('Admin dashboard stats error:', error);
    res.status(500).json({ message: 'Server error generating dashboard analytics' });
  }
};

// @desc    Get Student Dashboard Analytics
// @route   GET /api/dashboard/student
// @access  Private (Student Only)
const getStudentStats = async (req, res) => {
  try {
    const myRegistrations = db.registrations.find({ studentId: req.user.id });
    const user = db.users.findOne({ id: req.user.id });
    const certificates = db.certificates.find({ studentId: req.user.id });
    
    // Sort notifications, latest first, limit to 10
    const notifications = db.notifications.find({ userId: req.user.id });
    notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Get corresponding events for registered ones
    const registeredEventIds = myRegistrations.map(r => r.eventId);
    const registeredEvents = db.events.find().filter(e => registeredEventIds.includes(e.id));

    const savedEvents = db.events.find().filter(e => (user.savedEvents || []).includes(e.id));

    const upcomingRegs = registeredEvents.filter(e => e.status === 'upcoming').length;
    const completedRegs = registeredEvents.filter(e => e.status === 'completed').length;

    res.json({
      metrics: {
        registeredCount: myRegistrations.length,
        upcomingCount: upcomingRegs,
        completedCount: completedRegs,
        savedCount: savedEvents.length,
        certificatesCount: certificates.length,
        unreadNotificationsCount: notifications.filter(n => !n.read).length
      },
      registrations: myRegistrations,
      savedEvents,
      certificates,
      notifications: notifications.slice(0, 15) // Return latest 15 notifications
    });
  } catch (error) {
    console.error('Student dashboard stats error:', error);
    res.status(500).json({ message: 'Server error generating student analytics' });
  }
};

// @desc    Mark notifications as read
// @route   PUT /api/dashboard/notifications/read
// @access  Private
const markNotificationsRead = async (req, res) => {
  try {
    await db.notifications.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.json({ message: 'Notifications marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error marking notifications' });
  }
};

module.exports = {
  getAdminStats,
  getStudentStats,
  markNotificationsRead
};
