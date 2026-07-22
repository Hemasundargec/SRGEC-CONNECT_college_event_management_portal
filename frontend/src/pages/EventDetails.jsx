import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import CountdownTimer from '../components/CountdownTimer';
import {
  Calendar,
  MapPin,
  Clock,
  User,
  Mail,
  Phone,
  Award,
  Users,
  AlertCircle,
  Bookmark,
  Share2,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function EventDetails() {
  const { id } = useParams();
  const { user, isAuthenticated, saveFavoriteEvent } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [successPageOpen, setSuccessPageOpen] = useState(false);
  const [registrationResult, setRegistrationResult] = useState(null);

  // Form states
  const [regType, setRegType] = useState('individual'); // 'individual' or 'team'
  const [teamName, setTeamName] = useState('');
  const [leaderRollNumber, setLeaderRollNumber] = useState(user?.rollNumber || '');
  const [leaderPhone, setLeaderPhone] = useState(user?.phone || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [year, setYear] = useState(user?.year || '1');
  const [section, setSection] = useState(user?.section || 'A');

  // Team Member Names (State fields)
  const [member2Name, setMember2Name] = useState('');
  const [member3Name, setMember3Name] = useState('');
  const [member4Name, setMember4Name] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [departmentsList, setDepartmentsList] = useState([]);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        setLoading(true);
        const data = await api.get(`/api/events/${id}`);
        setEvent(data);

        const depts = await api.get('/api/departments');
        setDepartmentsList(depts);

        if (user) {
          setIsSaved((user.savedEvents || []).includes(data.id));
          // Pre-populate fields
          setLeaderRollNumber(user.rollNumber || '');
          setLeaderPhone(user.phone || '');
          setDepartment(user.department || (depts.length > 0 ? depts[0].code : ''));
          setYear(user.year || '1');
          setSection(user.section || 'A');
        }
      } catch (err) {
        console.error(err);
        showToast('Event details not found', 'error');
        navigate('/events');
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, [id, user]);

  const handleSave = async () => {
    if (!isAuthenticated) {
      return showToast('Log in to add events to your favorites list.', 'warning');
    }
    const res = await saveFavoriteEvent(event.id);
    if (res) setIsSaved(!isSaved);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    // Validations
    if (regType === 'team' && !teamName) {
      return showToast('Team name is required', 'warning');
    }
    if (!leaderRollNumber || !leaderPhone || !department) {
      return showToast('Please complete personal/leader details', 'warning');
    }

    const payload = {
      eventId: event.id,
      type: regType,
      teamName,
      leaderName: regType === 'individual' ? user.name : user.name,
      leaderRollNumber,
      leaderEmail: user.email,
      leaderPhone,
      member2Name: regType === 'team' ? member2Name : '',
      member3Name: regType === 'team' ? member3Name : '',
      member4Name: regType === 'team' ? member4Name : '',
      department,
      year,
      section
    };

    try {
      setLoading(true);
      const res = await api.post('/api/registrations', payload);
      setRegistrationResult(res);
      setSuccessPageOpen(true);
      setRegisterModalOpen(false);
      showToast('Registration successful!', 'success');
    } catch (err) {
      showToast(err.message || 'Failed to complete registration', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !event) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-sm font-bold text-slate-400 animate-pulse">Loading Event Specifications...</div>
      </div>
    );
  }

  const isClosed = new Date() > new Date(event.registrationDeadline);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* BREADCRUMB */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Link to="/events" className="hover:text-indigo-400">Events</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-300 truncate">{event.name}</span>
        </div>

        {/* HERO HEADER */}
        <div className="glass-card overflow-hidden rounded-3xl border border-white/5 grid grid-cols-1 md:grid-cols-12 gap-8 p-6 md:p-8">
          {/* Poster image */}
          <div className="md:col-span-5 h-72 md:h-96 rounded-2xl overflow-hidden shadow-2xl relative">
            <img
              src={event.posterImage}
              alt={event.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4 px-3 py-1 rounded bg-indigo-600 font-bold text-[10px] uppercase tracking-wider text-white">
              {event.category}
            </div>
          </div>

          {/* Core specs details */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2 items-center">
                <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-widest bg-indigo-950/40 border border-indigo-500/20 px-3 py-1 rounded-full">
                  {event.department}
                </span>
                <span className={`text-xs font-extrabold uppercase tracking-widest px-3 py-1 rounded-full 
                  ${event.status === 'upcoming' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/20' : ''}
                  ${event.status === 'ongoing' ? 'bg-amber-950/60 text-amber-400 border border-amber-500/20' : ''}
                  ${event.status === 'completed' ? 'bg-slate-900 text-slate-500 border border-white/5' : ''}
                `}>
                  {event.status}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight">{event.name}</h1>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">{event.description}</p>
            </div>

            {/* Quick stats grid */}
            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center text-indigo-400">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Date & Time</p>
                  <p className="text-xs font-bold text-slate-200">{event.date} &bull; {event.time}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center text-indigo-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Venue Location</p>
                  <p className="text-xs font-bold text-slate-200 truncate max-w-[150px]">{event.venue}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center text-indigo-400">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Team Capacity</p>
                  <p className="text-xs font-bold text-slate-200">
                    {event.maxTeamSize > 1 ? `Up to ${event.maxTeamSize} Members` : 'Individual Registration'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-slate-900 border border-white/5 flex items-center justify-center text-indigo-400">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Prizes Allocated</p>
                  <p className="text-xs font-bold text-slate-200 truncate max-w-[150px]">{event.prizes || 'Certificates'}</p>
                </div>
              </div>
            </div>

            {/* CTA action bar */}
            <div className="flex items-center justify-between border-t border-white/5 pt-6 gap-4">
              <div className="flex-1">
                <CountdownTimer deadline={event.registrationDeadline} label="Registration Deadline" />
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleSave}
                  className={`p-3 rounded-xl border transition-all cursor-pointer
                    ${isSaved
                      ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-400'
                      : 'border-white/10 text-slate-400 hover:text-white'
                    }
                  `}
                  title="Bookmark event"
                >
                  <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-indigo-500' : ''}`} />
                </button>

                {isClosed ? (
                  <button
                    disabled
                    className="px-6 py-3 rounded-xl bg-slate-900 border border-white/5 text-slate-500 font-bold text-xs cursor-not-allowed"
                  >
                    Registration Closed
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      if (!isAuthenticated) {
                        showToast('Please login to register for this event', 'warning');
                        navigate('/login');
                      } else {
                        setRegisterModalOpen(true);
                      }
                    }}
                    className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/25 active:scale-95 transition-all cursor-pointer glow-btn"
                  >
                    Register Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RULEBOOK & ELIGIBILITY */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-2 glass-card p-6 md:p-8 rounded-2xl border border-white/5 space-y-4">
            <h3 className="text-lg font-bold text-white">Event Rules & Guidelines</h3>
            <div className="text-xs sm:text-sm text-slate-400 whitespace-pre-line leading-relaxed space-y-2">
              {event.rules ? event.rules : 'No specific rules outlined. Please coordinate with the faculty coordinators.'}
            </div>
          </div>

          <div className="glass-card p-6 md:p-8 rounded-2xl border border-white/5 space-y-6">
            <div className="space-y-3">
              <h3 className="text-lg font-bold text-white">Eligibility</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{event.eligibility || 'Open to all departments'}</p>
            </div>

            {/* Coordinator box */}
            <div className="border-t border-white/5 pt-6 space-y-4">
              <h4 className="text-xs uppercase font-extrabold text-slate-500 tracking-wider">Event Coordinator</h4>
              <div className="space-y-3 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-400" />
                  <span className="font-bold text-slate-200">{event.coordinatorName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-indigo-400" />
                  <span className="truncate">{event.coordinatorEmail}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-indigo-400" />
                  <span>{event.coordinatorPhone}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* REGISTRATION MODAL */}
      {registerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card p-8 rounded-3xl w-full max-w-lg relative border border-white/10 animate-slide-in max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-extrabold text-white text-center mb-1">Event Entry Form</h2>
            <p className="text-[10px] text-slate-400 text-center mb-6">Registering for {event.name}</p>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {event.maxTeamSize > 1 && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Registration Type</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setRegType('individual')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-colors
                        ${regType === 'individual'
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'border-white/10 text-slate-400 hover:border-white/20'
                        }
                      `}
                    >
                      Individual
                    </button>
                    <button
                      type="button"
                      onClick={() => setRegType('team')}
                      className={`py-2 rounded-xl text-xs font-bold border transition-colors
                        ${regType === 'team'
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'border-white/10 text-slate-400 hover:border-white/20'
                        }
                      `}
                    >
                      Team
                    </button>
                  </div>
                </div>
              )}

              {regType === 'team' && (
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Team Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your team name"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    {regType === 'team' ? 'Leader Roll Number' : 'Roll Number'}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 22CSE015"
                    value={leaderRollNumber}
                    onChange={(e) => setLeaderRollNumber(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    {regType === 'team' ? 'Leader Phone' : 'Phone Number'}
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="10-digit number"
                    value={leaderPhone}
                    onChange={(e) => setLeaderPhone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Dept</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none uppercase text-white"
                  >
                    {departmentsList.map(dept => (
                      <option key={dept.id} value={dept.code}>{dept.code}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Year</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:outline-none"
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
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:outline-none"
                  >
                    <option value="A">Sec A</option>
                    <option value="B">Sec B</option>
                    <option value="C">Sec C</option>
                    <option value="D">Sec D</option>
                  </select>
                </div>
              </div>

              {regType === 'team' && (
                <div className="border-t border-white/5 pt-4 space-y-3">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Team Member Names</h4>
                  
                  {event.maxTeamSize >= 2 && (
                    <input
                      type="text"
                      placeholder="Member 2 Name"
                      value={member2Name}
                      onChange={(e) => setMember2Name(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                    />
                  )}
                  {event.maxTeamSize >= 3 && (
                    <input
                      type="text"
                      placeholder="Member 3 Name (Optional)"
                      value={member3Name}
                      onChange={(e) => setMember3Name(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                    />
                  )}
                  {event.maxTeamSize >= 4 && (
                    <input
                      type="text"
                      placeholder="Member 4 Name (Optional)"
                      value={member4Name}
                      onChange={(e) => setMember4Name(e.target.value)}
                      className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
                    />
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setRegisterModalOpen(false)}
                  className="py-3 rounded-xl border border-white/10 text-slate-300 font-bold hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-colors cursor-pointer"
                >
                  Submit Form
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SUCCESS SCREEN PAGE */}
      {successPageOpen && registrationResult && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur flex items-center justify-center p-4">
          <div className="glass-card p-8 rounded-3xl w-full max-w-md border border-indigo-500/20 text-center space-y-6 relative overflow-hidden animate-slide-in">
            {/* Sparkle Glow Background */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-indigo-500/10 rounded-full blur-[60px]"></div>

            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 mx-auto shadow-inner">
              <Sparkles className="w-8 h-8 animate-float" />
            </div>

            <div className="space-y-1.5">
              <h2 className="text-xl font-black text-white">Registration Complete!</h2>
              <p className="text-xs text-slate-400">
                A confirmation email has been dispatched to your email address.
              </p>
            </div>

            {/* QR Card summary */}
            <div className="bg-slate-950 p-4 border border-white/5 rounded-2xl flex flex-col items-center gap-4">
              <img
                src={registrationResult.qrCode}
                alt="Registration QR Code"
                className="w-40 h-40 rounded-xl border-4 border-white shadow-xl"
              />
              <div className="text-xs text-slate-400 space-y-1">
                <p>Registration ID: <span className="font-bold text-slate-200">{registrationResult.registrationId}</span></p>
                <p>Event: <span className="font-bold text-slate-200">{event.name}</span></p>
                <p>Leader Name: <span className="font-bold text-slate-200">{user?.name}</span></p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <a
                href={registrationResult.qrCode}
                download={`CampusConnect_${registrationResult.registrationId}.png`}
                className="py-2.5 rounded-xl border border-white/10 text-xs font-bold hover:bg-white/5 transition-colors cursor-pointer block"
              >
                Download QR
              </a>
              <button
                onClick={() => {
                  setSuccessPageOpen(false);
                  navigate('/dashboard');
                }}
                className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold transition-colors cursor-pointer text-white"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
