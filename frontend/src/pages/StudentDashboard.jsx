import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import {
  User,
  Calendar,
  Award,
  Bell,
  Heart,
  Settings,
  Download,
  Trash2,
  ExternalLink,
  QrCode,
  MapPin,
  Clock,
  Printer,
  Sparkles
} from 'lucide-react';

export default function StudentDashboard() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState('registered'); // 'registered', 'saved', 'notifications', 'certificates', 'settings'
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Profile Settings Form states
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [profileDept, setProfileDept] = useState(user?.department || '');
  const [profileYear, setProfileYear] = useState(user?.year || '1');
  const [profileSec, setProfileSec] = useState(user?.section || 'A');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Certificate Modal State
  const [activeCertificate, setActiveCertificate] = useState(null);
  const [qrModalReg, setQrModalReg] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const data = await api.get('/api/dashboard/student');
      setDashboardData(data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: profileName,
        phone: profilePhone,
        department: profileDept,
        year: profileYear,
        section: profileSec
      };
      if (newPassword) payload.password = newPassword;

      await updateProfile(payload);
      setNewPassword('');
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelReg = async (regId) => {
    if (!window.confirm('Are you sure you want to cancel this event registration?')) return;
    try {
      await api.delete(`/api/registrations/${regId}`);
      showToast('Registration cancelled successfully', 'success');
      fetchDashboard();
    } catch (err) {
      showToast(err.message || 'Failed to cancel registration', 'error');
    }
  };

  if (loading && !dashboardData) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-sm font-bold text-slate-400 animate-pulse font-mono">Loading Student Dashboard...</div>
      </div>
    );
  }

  const { registrations = [], savedEvents = [], certificates = [], notifications = [], metrics = {} } = dashboardData || {};

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* WELCOME BAR */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white text-2xl font-bold shadow-xl shadow-indigo-500/10">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white">{user.name}</h1>
              <p className="text-xs text-slate-400">
                {user.rollNumber} &bull; {user.department} &bull; Section {user.section} &bull; {user.year}nd Year
              </p>
            </div>
          </div>

          {/* Quick Metrics Grid */}
          <div className="flex flex-wrap gap-4 text-center">
            <div className="px-4 py-2 bg-slate-900 border border-white/5 rounded-xl">
              <p className="text-xl font-extrabold text-white">{metrics.registeredCount || 0}</p>
              <p className="text-[9px] uppercase text-slate-500 tracking-wider">Registered</p>
            </div>
            <div className="px-4 py-2 bg-slate-900 border border-white/5 rounded-xl">
              <p className="text-xl font-extrabold text-indigo-400">{metrics.certificatesCount || 0}</p>
              <p className="text-[9px] uppercase text-slate-500 tracking-wider">Certificates</p>
            </div>
            <div className="px-4 py-2 bg-slate-900 border border-white/5 rounded-xl">
              <p className="text-xl font-extrabold text-amber-400">{metrics.savedCount || 0}</p>
              <p className="text-[9px] uppercase text-slate-500 tracking-wider">Bookmarks</p>
            </div>
          </div>
        </div>

        {/* SIDE BAR NAVIGATION TABS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
          <div className="glass-panel p-2.5 rounded-2xl flex flex-col gap-1.5 md:col-span-1 border border-white/5">
            <button
              onClick={() => setActiveTab('registered')}
              className={`flex items-center gap-3 w-full px-4 py-3 text-left text-xs font-bold rounded-xl transition-all cursor-pointer
                ${activeTab === 'registered'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }
              `}
            >
              <Calendar className="w-4 h-4" />
              Registered Events
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex items-center gap-3 w-full px-4 py-3 text-left text-xs font-bold rounded-xl transition-all cursor-pointer
                ${activeTab === 'saved'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }
              `}
            >
              <Heart className="w-4 h-4" />
              Saved / Favorites
            </button>
            <button
              onClick={() => setActiveTab('certificates')}
              className={`flex items-center gap-3 w-full px-4 py-3 text-left text-xs font-bold rounded-xl transition-all cursor-pointer
                ${activeTab === 'certificates'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }
              `}
            >
              <Award className="w-4 h-4" />
              My Certificates
            </button>
            <button
              onClick={() => setActiveTab('notifications')}
              className={`flex items-center gap-3 w-full px-4 py-3 text-left text-xs font-bold rounded-xl transition-all cursor-pointer relative
                ${activeTab === 'notifications'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }
              `}
            >
              <Bell className="w-4 h-4" />
              Notifications
              {metrics.unreadNotificationsCount > 0 && (
                <span className="absolute right-4 h-2.5 w-2.5 bg-rose-500 rounded-full"></span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-3 w-full px-4 py-3 text-left text-xs font-bold rounded-xl transition-all cursor-pointer
                ${activeTab === 'settings'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }
              `}
            >
              <Settings className="w-4 h-4" />
              Profile Settings
            </button>
          </div>

          {/* MAIN WORKSPACE PANEL */}
          <div className="md:col-span-3">
            {activeTab === 'registered' && (
              <div className="space-y-4">
                <h3 className="text-md font-bold text-white mb-2">Active Registrations</h3>
                {registrations.length === 0 ? (
                  <div className="empty-state-card py-16 text-center">
                    <Calendar className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                    <p className="text-slate-400 text-xs">You haven't registered for any events yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {registrations.map((reg) => (
                      <div key={reg.id} className="glass-card p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-48 bg-slate-900/10">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider bg-indigo-950/40 border border-indigo-500/20 px-2 py-0.5 rounded">
                              {reg.registrationId}
                            </span>
                            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded
                              ${reg.status === 'approved' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/20' : ''}
                              ${reg.status === 'pending' ? 'bg-amber-950/60 text-amber-400 border border-amber-500/20' : ''}
                              ${reg.status === 'rejected' ? 'bg-rose-950/60 text-rose-400 border border-rose-500/20' : ''}
                            `}>
                              {reg.status}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-white leading-snug line-clamp-1">{reg.eventName}</h4>
                          <p className="text-[10px] text-slate-400">
                            Registered as: <span className="font-bold text-slate-200 capitalize">{reg.type}</span> 
                            {reg.teamName && ` &bull; Team: ${reg.teamName}`}
                          </p>
                        </div>

                        <div className="flex justify-between items-center border-t border-white/5 pt-3">
                          <button
                            onClick={() => setQrModalReg(reg)}
                            className="p-2 rounded bg-slate-950 border border-white/15 text-slate-300 hover:text-white flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                            <span>Show QR</span>
                          </button>

                          <button
                            onClick={() => handleCancelReg(reg.id)}
                            className="p-2 text-rose-400 hover:bg-rose-950/20 rounded text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Cancel Entry</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'saved' && (
              <div className="space-y-4">
                <h3 className="text-md font-bold text-white mb-2">Bookmarked Events</h3>
                {savedEvents.length === 0 ? (
                  <div className="empty-state-card py-16">
                    <Heart className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                    <p className="text-slate-400 text-xs">No bookmarks saved yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {savedEvents.map((event) => (
                      <div key={event.id} className="glass-card p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-44 bg-slate-900/10">
                        <div className="space-y-2">
                          <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">{event.department} &bull; {event.category}</span>
                          <h4 className="text-sm font-bold text-white leading-snug line-clamp-1">{event.name}</h4>
                          <p className="text-[10px] text-slate-400 line-clamp-2 leading-relaxed">{event.description}</p>
                        </div>

                        <div className="flex justify-between items-center border-t border-white/5 pt-3">
                          <span className="text-[10px] text-slate-500 font-mono">Date: {event.date}</span>
                          <Link
                            to={`/events/${event.id}`}
                            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5"
                          >
                            <span>Go register</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'certificates' && (
              <div className="space-y-4">
                <h3 className="text-md font-bold text-white mb-2">Verified Participation Certificates</h3>
                {certificates.length === 0 ? (
                  <div className="empty-state-card py-16">
                    <Award className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                    <p className="text-slate-400 text-xs">Certificates will be generated once events are marked complete.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {certificates.map((cert) => (
                      <div key={cert.id} className="glass-card p-5 rounded-2xl border border-white/5 flex flex-col justify-between h-44 bg-slate-900/10">
                        <div className="space-y-2">
                          <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">{cert.certificateId}</span>
                          <h4 className="text-sm font-bold text-white line-clamp-1">{cert.eventName}</h4>
                          <p className="text-[10px] text-slate-400">Awarded for active academic participation.</p>
                        </div>

                        <div className="flex justify-between items-center border-t border-white/5 pt-3">
                          <span className="text-[9px] text-slate-500 font-bold">{cert.date}</span>
                          <button
                            onClick={() => setActiveCertificate(cert)}
                            className="p-2 rounded bg-indigo-600 hover:bg-indigo-500 text-white flex items-center gap-1.5 text-xs font-bold cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Claim & View</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-4">
                <h3 className="text-md font-bold text-white mb-2">Notifications History</h3>
                {notifications.length === 0 ? (
                  <div className="empty-state-card py-16">
                    <Bell className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                    <p className="text-slate-400 text-xs">No updates logged.</p>
                  </div>
                ) : (
                  <div className="glass-card rounded-2xl border border-white/5 divide-y divide-white/5 overflow-hidden">
                    {notifications.map((notif) => (
                      <div key={notif.id} className="p-4 hover:bg-white/5 transition-colors">
                        <div className="flex justify-between items-start gap-4">
                          <p className="text-xs font-bold text-slate-200">{notif.title}</p>
                          <span className="text-[9px] text-slate-500 font-mono">
                            {new Date(notif.createdAt).toLocaleDateString()} &bull; {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{notif.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="glass-card p-6 md:p-8 rounded-2xl border border-white/5 space-y-6">
                <h3 className="text-md font-bold text-white border-b border-white/5 pb-3">Update Profile Coordinates</h3>
                
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                      <input
                        type="text"
                        required
                        value={profileName}
                        onChange={(e) => setProfileName(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone Number</label>
                      <input
                        type="tel"
                        required
                        value={profilePhone}
                        onChange={(e) => setProfilePhone(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department</label>
                      <input
                        type="text"
                        required
                        value={profileDept}
                        onChange={(e) => setProfileDept(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm text-white focus:outline-none uppercase"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Year</label>
                      <select
                        value={profileYear}
                        onChange={(e) => setProfileYear(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm text-white focus:outline-none"
                      >
                        <option value="1">1st Yr</option>
                        <option value="2">2nd Yr</option>
                        <option value="3">3rd Yr</option>
                        <option value="4">4th Yr</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Section</label>
                      <select
                        value={profileSec}
                        onChange={(e) => setProfileSec(e.target.value)}
                        className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm text-white focus:outline-none"
                      >
                        <option value="A">Sec A</option>
                        <option value="B">Sec B</option>
                        <option value="C">Sec C</option>
                        <option value="D">Sec D</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Change Password (Optional)</label>
                    <input
                      type="password"
                      placeholder="Leave blank to keep current password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm text-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold active:scale-95 transition-all cursor-pointer"
                  >
                    {submitting ? 'Updating...' : 'Save Configuration Changes'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* QR CODE OVERLAY MODAL */}
      {qrModalReg && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card p-8 rounded-3xl w-full max-w-sm border border-white/10 text-center space-y-6 animate-slide-in">
            <h3 className="text-md font-bold text-white">Event Verification Code</h3>
            
            <div className="bg-white p-3.5 rounded-2xl inline-block shadow-2xl">
              <img
                src={qrModalReg.qrCode}
                alt="Registration QR Code"
                className="w-48 h-48"
              />
            </div>

            <div className="text-xs text-slate-400 space-y-1">
              <p>Registration ID: <span className="font-bold text-slate-200">{qrModalReg.registrationId}</span></p>
              <p>Event: <span className="font-bold text-slate-200">{qrModalReg.eventName}</span></p>
              <p>Status: <span className="font-bold text-slate-200 capitalize">{qrModalReg.status}</span></p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <a
                href={qrModalReg.qrCode}
                download={`QR_${qrModalReg.registrationId}.png`}
                className="py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg block"
              >
                Download QR
              </a>
              <button
                onClick={() => setQrModalReg(null)}
                className="py-2 border border-white/10 hover:bg-white/5 text-slate-300 text-xs font-bold rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIGITAL CERTIFICATE MODAL */}
      {activeCertificate && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="max-w-3xl w-full relative animate-slide-in space-y-4">
            
            {/* Control buttons */}
            <div className="flex justify-end gap-3 no-print">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-900 border border-white/10 text-xs font-bold hover:bg-white/5 text-slate-200 rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Print Certificate</span>
              </button>
              <button
                onClick={() => setActiveCertificate(null)}
                className="px-4 py-2 bg-rose-950/40 border border-rose-500/20 text-xs font-bold text-rose-300 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Certificate Core Layout */}
            <div className="bg-stone-50 border-[16px] border-stone-200 p-12 text-stone-800 shadow-2xl relative select-none font-serif text-center aspect-[1.414/1] flex flex-col justify-between items-center rounded-sm">
              {/* Inner thin border */}
              <div className="absolute inset-2 border-2 border-double border-amber-700/30"></div>

              {/* Logo / Insignia */}
              <div className="space-y-1 relative z-10 flex flex-col items-center">
                <div className="flex h-12 w-12 items-center justify-center rounded bg-amber-800 text-amber-50 text-xl font-bold shadow-lg">
                  C
                </div>
                <h2 className="text-xl font-bold tracking-widest text-amber-800 font-sans uppercase">CAMPUSCONNECT ACADEMY</h2>
                <p className="text-[10px] text-stone-500 font-sans tracking-widest">OFFICIAL PARTICIPATION ARCHIVE</p>
              </div>

              {/* Certificate wording */}
              <div className="space-y-4 relative z-10">
                <p className="text-xs italic text-stone-500">This is proudly presented to</p>
                <h1 className="text-3xl font-black text-amber-900 tracking-wide underline decoration-amber-700/20 underline-offset-8">
                  {activeCertificate.studentName}
                </h1>
                <p className="text-xs text-stone-600 max-w-xl mx-auto leading-relaxed font-sans">
                  of Roll Number <span className="font-bold text-stone-900">{activeCertificate.rollNumber || 'N/A'}</span>, Department of <span className="font-bold text-stone-900">{activeCertificate.department}</span>, for active student participation in the college technical/non-technical event
                </p>
                <h3 className="text-lg font-bold text-stone-900 tracking-wide font-sans">
                  "{activeCertificate.eventName}"
                </h3>
                <p className="text-[11px] text-stone-500 font-sans">
                  conducted on {activeCertificate.date} at Central Campus.
                </p>
              </div>

              {/* Signature Seals */}
              <div className="w-full flex justify-between items-end px-6 border-t border-stone-300/60 pt-6 font-sans text-xs text-stone-500 relative z-10">
                <div className="flex flex-col items-center">
                  <div className="h-6 w-20 bg-amber-800/10 flex items-center justify-center text-[10px] italic text-amber-900/50 rounded mb-1 select-none">
                    CC Verification
                  </div>
                  <span className="font-semibold text-stone-700">Dean Academics</span>
                  <span className="text-[9px] opacity-75">Campus Authority</span>
                </div>

                {/* Insignia Stamp Mock */}
                <div className="h-16 w-16 border-4 border-amber-800/20 rounded-full flex flex-col items-center justify-center text-[8px] text-amber-800/60 font-bold select-none rotate-12">
                  <span>VERIFIED</span>
                  <Sparkles className="w-3.5 h-3.5 mt-0.5" />
                </div>

                <div className="flex flex-col items-center">
                  <span className="font-bold text-stone-700 italic border-b border-stone-400 pb-1 mb-1 leading-none text-stone-900">
                    {activeCertificate.certificateId}
                  </span>
                  <span className="font-semibold text-stone-700">Event Coordinator</span>
                  <span className="text-[9px] opacity-75">{activeCertificate.department} Coordinator</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
