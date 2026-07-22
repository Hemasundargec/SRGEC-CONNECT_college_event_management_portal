import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  Calendar, Users, Building2, Award, Megaphone, Image as ImageIcon,
  Download, Plus, Edit2, Trash2, Check, X, Search, FileText, QrCode, Scan,
  Phone, Mail, MapPin, Activity, LayoutDashboard
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('analytics'); // 'analytics', 'events', 'registrations', 'results', 'announcements', 'departments', 'coordinators', 'gallery'
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  // Search/Filter states
  const [searchReg, setSearchReg] = useState('');
  const [filterEvent, setFilterEvent] = useState('All');
  const [eventsList, setEventsList] = useState([]);
  const [registrationsList, setRegistrationsList] = useState([]);
  const [deptsList, setDeptsList] = useState([]);
  const [coordinatorsList, setCoordinatorsList] = useState([]);
  const [galleryList, setGalleryList] = useState([]);

  // Mock QR Scanner state
  const [scanCode, setScanCode] = useState('');
  const [scanning, setScanning] = useState(false);

  // Creation Modals / Form States
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [eventForm, setEventForm] = useState({
    name: '', department: 'CSE', category: 'Hackathon', description: '',
    rules: '', eligibility: '', date: '', time: '', venue: '',
    maxTeamSize: '1', registrationDeadline: '', coordinatorName: '',
    coordinatorEmail: '', coordinatorPhone: '', prizes: '', posterImage: ''
  });
  const [posterFile, setPosterFile] = useState(null);

  // Result Form State
  const [resultForm, setResultForm] = useState({
    eventId: '', winnerName: '', winnerRollNumber: '', winnerDept: 'CSE',
    runnerName: '', runnerRollNumber: '', runnerDept: 'CSE', prizeDetails: '', projectName: ''
  });

  // Announcement Form State
  const [notifForm, setNotifForm] = useState({ title: '', content: '', department: 'CSE' });

  // Department Form State
  const [deptForm, setDeptForm] = useState({ code: '', name: '' });

  // Contact Form State
  const [coordForm, setCoordForm] = useState({
    department: 'CSE', facultyCoordinator: '', studentCoordinator: '', phone: '', email: '', officeLocation: ''
  });

  // Gallery Form State
  const [galleryForm, setGalleryForm] = useState({ title: '', category: 'Hackathon', type: 'image', url: '' });
  const [galleryFile, setGalleryFile] = useState(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      const resStats = await api.get('/api/dashboard/admin');
      setStats(resStats);

      const evs = await api.get('/api/events');
      setEventsList(evs);
      if (evs.length > 0 && !resultForm.eventId) {
        setResultForm(prev => ({ ...prev, eventId: evs[0].id }));
      }

      const regs = await api.get('/api/registrations');
      setRegistrationsList(regs);

      const depts = await api.get('/api/departments');
      setDeptsList(depts);

      const coords = await api.get('/api/contacts');
      setCoordinatorsList(coords);

      const gall = await api.get('/api/gallery');
      setGalleryList(gall);

    } catch (err) {
      console.error(err);
      showToast('Error loading administrator specifications', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- EXPORT DOWNLOADS ---
  const handleExport = async (format) => {
    try {
      const filename = `CampusConnect_Registrations_${Date.now()}.${format === 'csv' ? 'csv' : 'xlsx'}`;
      let url = `/api/registrations/export?format=${format}`;
      if (filterEvent !== 'All') url += `&eventId=${filterEvent}`;

      await api.download(url, filename);
      showToast('Report downloaded successfully.', 'success');
    } catch (err) {
      showToast('Failed to export registrations', 'error');
    }
  };

  // --- MOCK QR SCANNER ATTENDANCE ---
  const handleQRScanSubmit = async (e) => {
    e.preventDefault();
    if (!scanCode) return;
    setScanning(true);
    try {
      const res = await api.post('/api/registrations/scan', { registrationId: scanCode });
      showToast(res.message, 'success');
      setScanCode('');
      fetchData();
    } catch (err) {
      showToast(err.message || 'QR Scan verification failed', 'error');
    } finally {
      setScanning(false);
    }
  };

  // --- APPROVE/REJECT REGISTRATIONS ---
  const handleRegStatus = async (id, action) => {
    try {
      await api.put(`/api/registrations/${id}/${action}`);
      showToast(`Registration ${action}d successfully.`, 'success');
      fetchData();
    } catch (err) {
      showToast('Failed to update registration status', 'error');
    }
  };

  // --- EVENT CRUD ---
  const handleEventFormChange = (e) => {
    setEventForm({ ...eventForm, [e.target.name]: e.target.value });
  };

  const handleCreateOrEditEvent = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(eventForm).forEach(key => {
      formData.append(key, eventForm[key]);
    });

    if (posterFile) {
      formData.append('poster', posterFile);
    }

    try {
      setLoading(true);
      if (editingEventId) {
        await api.put(`/api/events/${editingEventId}`, formData, true);
        showToast('Event updated successfully.', 'success');
      } else {
        await api.post('/api/events', formData, true);
        showToast('New event published successfully.', 'success');
      }
      setEventModalOpen(false);
      setEditingEventId(null);
      setPosterFile(null);
      setEventForm({
        name: '', department: 'CSE', category: 'Hackathon', description: '',
        rules: '', eligibility: '', date: '', time: '', venue: '',
        maxTeamSize: '1', registrationDeadline: '', coordinatorName: '',
        coordinatorEmail: '', coordinatorPhone: '', prizes: '', posterImage: ''
      });
      fetchData();
    } catch (err) {
      showToast(err.message || 'Failed to publish event', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditEventTrigger = (ev) => {
    setEditingEventId(ev.id);
    setEventForm({
      name: ev.name, department: ev.department, category: ev.category, description: ev.description,
      rules: ev.rules, eligibility: ev.eligibility, date: ev.date, time: ev.time, venue: ev.venue,
      maxTeamSize: ev.maxTeamSize.toString(), registrationDeadline: ev.registrationDeadline.substring(0, 16),
      coordinatorName: ev.coordinatorName, coordinatorEmail: ev.coordinatorEmail, coordinatorPhone: ev.coordinatorPhone,
      prizes: ev.prizes || '', posterImage: ev.posterImage
    });
    setEventModalOpen(true);
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Delete event and associated student registrations permanently?')) return;
    try {
      await api.delete(`/api/events/${id}`);
      showToast('Event deleted successfully.', 'success');
      fetchData();
    } catch (err) {
      showToast('Error deleting event', 'error');
    }
  };

  // --- ANNOUNCEMENT ---
  const handleAnnouncementSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/announcements', notifForm);
      showToast('Announcement posted & notification pushed.', 'success');
      setNotifForm({ title: '', content: '', department: 'CSE' });
      fetchData();
    } catch (err) {
      showToast('Error publishing announcement', 'error');
    }
  };

  // --- RESULTS ---
  const handleResultsSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/results', resultForm);
      showToast('Results published successfully and badges updated.', 'success');
      setResultForm({
        eventId: eventsList[0]?.id || '', winnerName: '', winnerRollNumber: '', winnerDept: 'CSE',
        runnerName: '', runnerRollNumber: '', runnerDept: 'CSE', prizeDetails: '', projectName: ''
      });
      fetchData();
    } catch (err) {
      showToast('Error publishing results', 'error');
    }
  };

  // --- DEPARTMENTS ---
  const handleDeptSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/departments', deptForm);
      showToast('Department registered successfully.', 'success');
      setDeptForm({ code: '', name: '' });
      fetchData();
    } catch (err) {
      showToast(err.message || 'Error saving department', 'error');
    }
  };

  // --- COORDINATORS ---
  const handleCoordSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/api/contacts', coordForm);
      showToast('Coordinator info saved successfully.', 'success');
      setCoordForm({
        department: 'CSE', facultyCoordinator: '', studentCoordinator: '', phone: '', email: '', officeLocation: ''
      });
      fetchData();
    } catch (err) {
      showToast('Error saving coordinator', 'error');
    }
  };

  // --- GALLERY ---
  const handleGallerySubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', galleryForm.title);
    formData.append('category', galleryForm.category);
    formData.append('type', 'image'); // gallery type is image

    if (galleryFile) {
      formData.append('file', galleryFile);
    } else {
      return showToast('Please select an image file first.', 'warning');
    }

    try {
      await api.post('/api/gallery', formData, true); // true sets multipart
      showToast('Media spotlight added successfully.', 'success');
      setGalleryForm({ title: '', category: 'Hackathon', type: 'image', url: '' });
      setGalleryFile(null);
      fetchData();
    } catch (err) {
      showToast(err.message || 'Error adding gallery media', 'error');
    }
  };

  if (loading && !stats) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-sm font-bold text-slate-400 animate-pulse font-mono">Bootstrapping SaaS Analytics Dashboard...</div>
      </div>
    );
  }

  const { metrics = {}, charts = {}, recentActivity = [] } = stats || {};

  // Custom Colors for Charts
  const COLORS = ['#6366f1', '#a78bfa', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

  // Filtered registrations
  const filteredRegs = registrationsList.filter(reg => {
    const matchesSearch = reg.studentName.toLowerCase().includes(searchReg.toLowerCase()) ||
                          reg.registrationId.toLowerCase().includes(searchReg.toLowerCase()) ||
                          (reg.teamName && reg.teamName.toLowerCase().includes(searchReg.toLowerCase()));
    const matchesEvent = filterEvent === 'All' || reg.eventId === filterEvent;
    return matchesSearch && matchesEvent;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* WELCOME BANNER */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-xl font-extrabold text-white">Central Operations Center</h1>
            <p className="text-xs text-slate-400">Authenticated as Super Administrator ({user.email})</p>
          </div>
          <button
            onClick={() => {
              setEditingEventId(null);
              setEventForm({
                name: '', department: 'CSE', category: 'Hackathon', description: '',
                rules: '', eligibility: '', date: '', time: '', venue: '',
                maxTeamSize: '1', registrationDeadline: '', coordinatorName: '',
                coordinatorEmail: '', coordinatorPhone: '', prizes: '', posterImage: ''
              });
              setEventModalOpen(true);
            }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold active:scale-95 transition-all cursor-pointer flex items-center gap-1.5 glow-btn"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Event</span>
          </button>
        </div>

        {/* OPERATIONS DIRECTORY NAVIGATION */}
        <div className="flex flex-wrap gap-2 border-b border-white/5 pb-4">
          {[
            { id: 'analytics', label: 'Analytics Panel', icon: LayoutDashboard },
            { id: 'events', label: 'Manage Events', icon: Calendar },
            { id: 'registrations', label: 'Registrations Manager', icon: Users },
            { id: 'results', label: 'Publish Results', icon: Award },
            { id: 'announcements', label: 'Announcements', icon: Megaphone },
            { id: 'departments', label: 'Departments', icon: Building2 },
            { id: 'coordinators', label: 'Coordinators', icon: Phone },
            { id: 'gallery', label: 'Media spotlight', icon: ImageIcon }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer
                  ${activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-lg'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB WORKSPACE */}

        {/* 1. ANALYTICS PANEL */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            {/* Metric widgets */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-2">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Events Published</p>
                <p className="text-3xl font-black text-white">{metrics.totalEvents || 0}</p>
                <p className="text-[10px] text-emerald-400 flex items-center gap-0.5"><Activity className="w-3.5 h-3.5" /> Upcoming: {metrics.upcomingEvents}</p>
              </div>
              <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-2">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Registrations</p>
                <p className="text-3xl font-black text-indigo-400">{metrics.totalRegistrations || 0}</p>
                <p className="text-[10px] text-indigo-400 flex items-center gap-0.5"><Activity className="w-3.5 h-3.5" /> Today's registrations: {metrics.todaysRegistrations}</p>
              </div>
              <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-2">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Academic Departments</p>
                <p className="text-3xl font-black text-white">{metrics.totalDepartments || 0}</p>
                <p className="text-[10px] text-slate-500">Active campus branches</p>
              </div>
              <div className="glass-card p-5 rounded-2xl border border-white/5 space-y-2">
                <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Central Announcements</p>
                <p className="text-3xl font-black text-amber-400">{metrics.announcementsCount || 0}</p>
                <p className="text-[10px] text-amber-400">Notices pushed to students</p>
              </div>
            </div>

            {/* Recharts Graphs */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Daily registration trends (Area Chart) */}
              <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold text-slate-300">Daily Registrations Trend (Past 7 Days)</h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={charts.dailyTrend}>
                      <defs>
                        <linearGradient id="colorRegs" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} />
                      <YAxis stroke="#94a3b8" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }} />
                      <Area type="monotone" dataKey="Registrations" stroke="#6366f1" fillOpacity={1} fill="url(#colorRegs)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Department Registration Distribution (Pie Chart) */}
              <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold text-slate-300">Department Distribution</h3>
                <div className="h-64 w-full flex flex-col justify-between">
                  <ResponsiveContainer width="100%" height="90%">
                    <PieChart>
                      <Pie
                        data={charts.departmentWise}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {charts.departmentWise.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', color: '#fff' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex flex-wrap justify-center gap-2 text-[9px] text-slate-400">
                    {charts.departmentWise.filter(d => d.value > 0).map((d, index) => (
                      <span key={d.name} className="flex items-center gap-1">
                        <span className="h-2 w-2 rounded-full inline-block" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                        {d.name} ({d.value})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent activity & scanner */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Recent activity list */}
              <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold text-slate-300">Recent Registrations Log</h3>
                <div className="divide-y divide-white/5 overflow-hidden">
                  {recentActivity.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">No registrations recorded</p>
                  ) : (
                    recentActivity.map((act) => (
                      <div key={act.id} className="py-3 flex items-center justify-between text-xs hover:bg-white/5 px-2 rounded-lg transition-colors">
                        <div>
                          <p className="font-bold text-slate-200">{act.studentName}</p>
                          <p className="text-[10px] text-slate-400">Registered for {act.eventName} &bull; Type: <span className="capitalize">{act.type}</span></p>
                        </div>
                        <div className="text-right">
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold
                            ${act.status === 'approved' ? 'bg-emerald-950/45 text-emerald-400' : 'bg-amber-950/45 text-amber-400'}
                          `}>
                            {act.status}
                          </span>
                          <p className="text-[9px] text-slate-500 mt-1">{new Date(act.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* MOCK QR CODE SCANNER */}
              <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <Scan className="w-5 h-5 text-indigo-400" />
                  <span>QR Ticket Verifier</span>
                </h3>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  During event entrance check-in, verify student entry by inputs of Registration ID code below. System will verify status and mark student attendance.
                </p>

                <form onSubmit={handleQRScanSubmit} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Enter Registration ID (e.g. REG-2026-12345)"
                    value={scanCode}
                    onChange={(e) => setScanCode(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={scanning}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <QrCode className="w-4 h-4" />
                    {scanning ? 'Verifying...' : 'Verify Entry Attendance'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* 2. MANAGE EVENTS */}
        {activeTab === 'events' && (
          <div className="space-y-6">
            <h3 className="text-md font-bold text-white mb-2">Academic & Cultural Events</h3>
            {eventsList.length === 0 ? (
              <div className="empty-state-card py-20 text-center">
                <Calendar className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">No events published yet.</p>
              </div>
            ) : (
              <div className="glass-card rounded-2xl border border-white/5 overflow-x-auto">
                <table className="min-w-full divide-y divide-white/5 text-left text-xs">
                  <thead className="bg-slate-900/50 uppercase text-[10px] font-bold text-slate-400 tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Event Details</th>
                      <th className="px-6 py-4">Department</th>
                      <th className="px-6 py-4">Category</th>
                      <th className="px-6 py-4">Date/Time</th>
                      <th className="px-6 py-4">Coordinator</th>
                      <th className="px-6 py-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {eventsList.map((ev) => (
                      <tr key={ev.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-200">{ev.name}</div>
                          <div className="text-[10px] text-indigo-400 truncate max-w-[200px]">{ev.venue}</div>
                        </td>
                        <td className="px-6 py-4 uppercase font-bold text-slate-300">{ev.department}</td>
                        <td className="px-6 py-4">{ev.category}</td>
                        <td className="px-6 py-4">
                          <div>{ev.date}</div>
                          <div className="text-[10px] text-slate-500">{ev.time}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-slate-300">{ev.coordinatorName}</div>
                          <div className="text-[10px] text-slate-500">{ev.coordinatorPhone}</div>
                        </td>
                        <td className="px-6 py-4 text-center space-x-2">
                          <button
                            onClick={() => handleEditEventTrigger(ev)}
                            className="p-1.5 rounded bg-indigo-950/50 border border-indigo-500/20 text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4.5 h-4.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteEvent(ev.id)}
                            className="p-1.5 rounded bg-rose-950/50 border border-rose-500/20 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 3. REGISTRATIONS MANAGER */}
        {activeTab === 'registrations' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
              <h3 className="text-md font-bold text-white">Event Entry Registrations</h3>
              
              {/* Filters & exports */}
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <select
                  value={filterEvent}
                  onChange={(e) => setFilterEvent(e.target.value)}
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none"
                >
                  <option value="All">All Events</option>
                  {eventsList.map(ev => (
                    <option key={ev.id} value={ev.id}>{ev.name}</option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Search name, ID..."
                  value={searchReg}
                  onChange={(e) => setSearchReg(e.target.value)}
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none placeholder-slate-500 w-40"
                />

                <div className="flex gap-1.5 shrink-0">
                  <button
                    onClick={() => handleExport('xlsx')}
                    className="p-2 rounded-xl bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="Export Excel"
                  >
                    <Download className="w-4.5 h-4.5 text-indigo-400 inline" />
                    <span className="text-[10px] font-bold pl-1">Excel</span>
                  </button>
                  <button
                    onClick={() => handleExport('csv')}
                    className="p-2 rounded-xl bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer"
                    title="Export CSV"
                  >
                    <FileText className="w-4.5 h-4.5 text-indigo-400 inline" />
                    <span className="text-[10px] font-bold pl-1">CSV</span>
                  </button>
                </div>
              </div>
            </div>

            {filteredRegs.length === 0 ? (
              <div className="empty-state-card py-20 text-center">
                <Users className="w-12 h-12 text-slate-700 mx-auto mb-3" />
                <p className="text-slate-400 text-sm">No registrations recorded for this event yet.</p>
              </div>
            ) : (
              <div className="glass-card rounded-2xl border border-white/5 overflow-x-auto">
                <table className="min-w-full divide-y divide-white/5 text-left text-xs">
                  <thead className="bg-slate-900/50 uppercase text-[10px] font-bold text-slate-400 tracking-wider">
                    <tr>
                      <th className="px-6 py-4">Reg ID</th>
                      <th className="px-6 py-4">Event Name</th>
                      <th className="px-6 py-4">Student Details</th>
                      <th className="px-6 py-4 text-center">Type</th>
                      <th className="px-6 py-4 text-center">Attendance</th>
                      <th className="px-6 py-4 text-center">Status</th>
                      <th className="px-6 py-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredRegs.map((reg) => {
                      const leader = reg.members && reg.members[0] ? reg.members[0] : {};
                      return (
                        <tr key={reg.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4 font-mono font-bold text-indigo-400">{reg.registrationId}</td>
                          <td className="px-6 py-4 font-bold text-slate-200">{reg.eventName}</td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-300">{reg.studentName}</div>
                            <div className="text-[10px] text-slate-500 uppercase">{leader.rollNumber} &bull; {leader.department} Yr {leader.year}</div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="capitalize">{reg.type}</span>
                            {reg.teamName && <div className="text-[9px] text-slate-500 font-bold">"{reg.teamName}"</div>}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold
                              ${reg.attendance ? 'bg-emerald-950/45 text-emerald-400' : 'bg-slate-950 text-slate-500'}
                            `}>
                              {reg.attendance ? 'Present' : 'Absent'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold
                              ${reg.status === 'approved' ? 'bg-emerald-950/45 text-emerald-400' : ''}
                              ${reg.status === 'pending' ? 'bg-amber-950/45 text-amber-400' : ''}
                              ${reg.status === 'rejected' ? 'bg-rose-950/45 text-rose-400' : ''}
                            `}>
                              {reg.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center space-x-2">
                            {reg.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleRegStatus(reg.id, 'approve')}
                                  className="p-1 rounded bg-emerald-950/50 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all cursor-pointer"
                                  title="Approve registration"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleRegStatus(reg.id, 'reject')}
                                  className="p-1 rounded bg-rose-950/50 border border-rose-500/20 text-rose-400 hover:bg-rose-600 hover:text-white transition-all cursor-pointer"
                                  title="Reject registration"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 4. PUBLISH RESULTS */}
        {activeTab === 'results' && (
          <div className="glass-card p-6 md:p-8 rounded-2xl border border-white/5 space-y-6">
            <h3 className="text-md font-bold text-white border-b border-white/5 pb-3">Publish Event Winner & Runner Details</h3>

            <form onSubmit={handleResultsSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Select Completed Event</label>
                <select
                  value={resultForm.eventId}
                  onChange={(e) => setResultForm({ ...resultForm, eventId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:outline-none"
                >
                  {eventsList.map(ev => (
                    <option key={ev.id} value={ev.id}>{ev.name} ({ev.department})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-white/5 pt-4">
                {/* Winner section */}
                <div className="space-y-3">
                  <h4 className="text-xs uppercase font-extrabold text-indigo-400 tracking-wider">🥇 Winner details</h4>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Winner Student Name</label>
                    <input
                      type="text" required placeholder="Enter student/team leader name"
                      value={resultForm.winnerName}
                      onChange={(e) => setResultForm({ ...resultForm, winnerName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Roll Number</label>
                      <input
                        type="text" required placeholder="e.g. 22CSE015"
                        value={resultForm.winnerRollNumber}
                        onChange={(e) => setResultForm({ ...resultForm, winnerRollNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Department</label>
                      <input
                        type="text" required placeholder="e.g. CSE"
                        value={resultForm.winnerDept}
                        onChange={(e) => setResultForm({ ...resultForm, winnerDept: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none uppercase"
                      />
                    </div>
                  </div>
                </div>

                {/* Runner up section */}
                <div className="space-y-3">
                  <h4 className="text-xs uppercase font-extrabold text-indigo-400 tracking-wider">🥈 Runner-Up details</h4>
                  <div>
                    <label className="block text-[10px] text-slate-400 mb-1">Runner-up Student Name</label>
                    <input
                      type="text" required placeholder="Enter student/team leader name"
                      value={resultForm.runnerName}
                      onChange={(e) => setResultForm({ ...resultForm, runnerName: e.target.value })}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Roll Number</label>
                      <input
                        type="text" required placeholder="e.g. 22CSE022"
                        value={resultForm.runnerRollNumber}
                        onChange={(e) => setResultForm({ ...resultForm, runnerRollNumber: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 mb-1">Department</label>
                      <input
                        type="text" required placeholder="e.g. CSE"
                        value={resultForm.runnerDept}
                        onChange={(e) => setResultForm({ ...resultForm, runnerDept: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none uppercase"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-white/5 pt-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Project Name / Remarks</label>
                  <input
                    type="text" placeholder="e.g. AI Attendance Predictor"
                    value={resultForm.projectName}
                    onChange={(e) => setResultForm({ ...resultForm, projectName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Prizes Details</label>
                  <input
                    type="text" placeholder="e.g. Cash prize INR 5000 + Trophy"
                    value={resultForm.prizeDetails}
                    onChange={(e) => setResultForm({ ...resultForm, prizeDetails: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Award className="w-4 h-4" />
                <span>Publish Event Results & Distribute Certificates</span>
              </button>
            </form>
          </div>
        )}

        {/* 5. ANNOUNCEMENTS */}
        {activeTab === 'announcements' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-1 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Push Announcement</h3>
              
              <form onSubmit={handleAnnouncementSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Title</label>
                  <input
                    type="text" required placeholder="Announcement title"
                    value={notifForm.title}
                    onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department Scope</label>
                  <select
                    value={notifForm.department}
                    onChange={(e) => setNotifForm({ ...notifForm, department: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none animate-none"
                  >
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="IT">IT</option>
                    <option value="EEE">EEE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Content Body</label>
                  <textarea
                    required rows="4" placeholder="Enter message coordinates to push to students..."
                    value={notifForm.content}
                    onChange={(e) => setNotifForm({ ...notifForm, content: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Post Notice Board
                </button>
              </form>
            </div>

            <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Active notice-board</h3>
              {stats.metrics.announcementsCount === 0 ? (
                <p className="text-xs text-slate-500">No active announcements</p>
              ) : (
                <div className="divide-y divide-white/5 max-h-96 overflow-y-auto pr-2">
                  {/* Pager mock */}
                  {eventsList.slice(0, 5).map((ev, idx) => (
                    <div key={idx} className="py-3 flex justify-between items-start gap-4">
                      <div>
                        <span className="text-[9px] font-bold text-indigo-400 uppercase bg-indigo-950/40 border border-indigo-500/20 px-2 py-0.5 rounded">CSE</span>
                        <h4 className="text-xs font-bold text-slate-200 mt-2">Registration open for {ev.name}</h4>
                        <p className="text-[11px] text-slate-400 mt-0.5">Please check dates on events details.</p>
                      </div>
                      <span className="text-[9px] text-slate-500">System Log</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 6. DEPARTMENTS */}
        {activeTab === 'departments' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-1 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Create Department</h3>
              
              <form onSubmit={handleDeptSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Code / Abbreviation</label>
                  <input
                    type="text" required placeholder="e.g. CSE"
                    value={deptForm.code}
                    onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department Name</label>
                  <input
                    type="text" required placeholder="e.g. Computer Science"
                    value={deptForm.name}
                    onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Register Branch
                </button>
              </form>
            </div>

            <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Branch list</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {deptsList.map((d) => (
                  <div key={d.id} className="p-3 bg-slate-950 border border-white/5 rounded-xl text-center space-y-1">
                    <p className="font-bold text-indigo-400 text-sm uppercase">{d.code}</p>
                    <p className="text-[10px] text-slate-500 line-clamp-1">{d.name}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. COORDINATORS */}
        {activeTab === 'coordinators' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-1 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Add Coordinator Contact</h3>
              
              <form onSubmit={handleCoordSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Branch Code</label>
                  <select
                    value={coordForm.department}
                    onChange={(e) => setCoordForm({ ...coordForm, department: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  >
                    {deptsList.map(d => (
                      <option key={d.id} value={d.code}>{d.code}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Faculty Coordinator</label>
                  <input
                    type="text" required placeholder="Professor Name"
                    value={coordForm.facultyCoordinator}
                    onChange={(e) => setCoordForm({ ...coordForm, facultyCoordinator: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Student Coordinator</label>
                  <input
                    type="text" placeholder="Student Leader Name"
                    value={coordForm.studentCoordinator}
                    onChange={(e) => setCoordForm({ ...coordForm, studentCoordinator: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone Contact</label>
                  <input
                    type="tel" required placeholder="Phone Number"
                    value={coordForm.phone}
                    onChange={(e) => setCoordForm({ ...coordForm, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email Contact</label>
                  <input
                    type="email" required placeholder="e.g. cse@college.edu"
                    value={coordForm.email}
                    onChange={(e) => setCoordForm({ ...coordForm, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Office Location Room</label>
                  <input
                    type="text" placeholder="e.g. Block A, Room 302"
                    value={coordForm.officeLocation}
                    onChange={(e) => setCoordForm({ ...coordForm, officeLocation: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Save Coordinates
                </button>
              </form>
            </div>

            <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Desk list</h3>
              <div className="divide-y divide-white/5">
                {coordinatorsList.map((c) => (
                  <div key={c.id} className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-400">
                    <div>
                      <p className="font-bold text-slate-200 uppercase">{c.department}</p>
                      <p className="text-[10px] mt-0.5">{c.officeLocation || 'Central Desk'}</p>
                    </div>
                    <div>
                      <p><span className="font-semibold text-slate-300">Faculty:</span> {c.facultyCoordinator}</p>
                      <p><span className="font-semibold text-slate-300">Student:</span> {c.studentCoordinator || 'N/A'}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> {c.phone}</p>
                      <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> {c.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 8. GALLERY SPOTLIGHT */}
        {activeTab === 'gallery' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-1 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Upload Media Snapshot</h3>
              
              <form onSubmit={handleGallerySubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Title / Description</label>
                  <input
                    type="text" required placeholder="Image descriptive title"
                    value={galleryForm.title}
                    onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Category Album</label>
                  <select
                    value={galleryForm.category}
                    onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  >
                    <option value="Hackathon">Hackathon</option>
                    <option value="Sports">Sports</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Project Expo">Project Expo</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Spotlight Image File</label>
                  <input
                    type="file"
                    required
                    accept="image/*"
                    onChange={(e) => setGalleryFile(e.target.files[0])}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none text-slate-400"
                  />
                  {galleryFile && (
                    <p className="text-[10px] text-emerald-400 mt-1">Selected: {galleryFile.name}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Upload Spotlight Image
                </button>
              </form>
            </div>

            <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-white/5 space-y-4">
              <h3 className="text-sm font-bold text-white border-b border-white/5 pb-2">Active Spotlight Mosaic</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {galleryList.map((item) => (
                  <div key={item.id} className="relative group rounded-xl overflow-hidden h-28 bg-slate-950 border border-white/5">
                    <img src={item.url} alt={item.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-slate-950/70 p-2 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-[9px] font-bold text-indigo-400 uppercase">{item.category}</p>
                      <p className="text-[9.5px] font-semibold text-white leading-tight line-clamp-2">{item.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* PUBLISH EVENT DRAWER / MODAL */}
      {eventModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card p-8 rounded-3xl w-full max-w-2xl relative border border-white/10 animate-slide-in max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-black text-white text-center mb-1">
              {editingEventId ? 'Configure Event Specifications' : 'Publish New College Event'}
            </h2>
            <p className="text-[10px] text-slate-400 text-center mb-6">
              {editingEventId ? 'Updating active event database' : 'Push event specs directly onto Notice Board'}
            </p>

            <form onSubmit={handleCreateOrEditEvent} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Event Name</label>
                  <input
                    type="text" required name="name" placeholder="e.g. ByteCode Contest"
                    value={eventForm.name} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Branch</label>
                    <select
                      name="department" value={eventForm.department} onChange={handleEventFormChange}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                    >
                      {deptsList.map(d => (
                        <option key={d.id} value={d.code}>{d.code}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                    <select
                      name="category" value={eventForm.category} onChange={handleEventFormChange}
                      className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                    >
                      <option value="Hackathon">Hackathon</option>
                      <option value="Coding Contest">Coding Contest</option>
                      <option value="Workshop">Workshop</option>
                      <option value="Quiz">Quiz</option>
                      <option value="Sports">Sports</option>
                      <option value="Cultural">Cultural</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</label>
                <textarea
                  required name="description" rows="3" placeholder="Enter brief overview summary of the event specifications..."
                  value={eventForm.description} onChange={handleEventFormChange}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Rules & Guidelines</label>
                  <textarea
                    name="rules" rows="3" placeholder="1. Plagiarism is banned&#10;2. Bring college ID card..."
                    value={eventForm.rules} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Eligibility Criteria</label>
                  <textarea
                    name="eligibility" rows="3" placeholder="e.g. Open to all branches (B.E/B.Tech/MCA)"
                    value={eventForm.eligibility} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Date</label>
                  <input
                    type="date" required name="date"
                    value={eventForm.date} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Time</label>
                  <input
                    type="text" required name="time" placeholder="e.g. 10:00 AM"
                    value={eventForm.time} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Venue Location</label>
                  <input
                    type="text" required name="venue" placeholder="e.g. Central Lab A"
                    value={eventForm.venue} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Max Team Size</label>
                  <input
                    type="number" required name="maxTeamSize" min="1"
                    value={eventForm.maxTeamSize} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Registration Deadline Date</label>
                  <input
                    type="datetime-local" required name="registrationDeadline"
                    value={eventForm.registrationDeadline} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Coordinator Name</label>
                  <input
                    type="text" required name="coordinatorName" placeholder="Dr. S. Ram"
                    value={eventForm.coordinatorName} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Coordinator Phone</label>
                  <input
                    type="tel" required name="coordinatorPhone" placeholder="10 digit number"
                    value={eventForm.coordinatorPhone} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Coordinator Email</label>
                  <input
                    type="email" required name="coordinatorEmail" placeholder="coordinator@college.edu"
                    value={eventForm.coordinatorEmail} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Prizes Allocated</label>
                  <input
                    type="text" name="prizes" placeholder="Winner: INR 5000, Runner: INR 2500"
                    value={eventForm.prizes} onChange={handleEventFormChange}
                    className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Event Poster Image File</label>
                  <input
                    type="file" name="poster" accept="image/*"
                    onChange={(e) => setPosterFile(e.target.files[0])}
                    className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-950 file:text-indigo-400 hover:file:bg-indigo-900 file:cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setEventModalOpen(false)}
                  className="py-2.5 border border-white/10 text-slate-400 hover:text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  Publish Specifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
