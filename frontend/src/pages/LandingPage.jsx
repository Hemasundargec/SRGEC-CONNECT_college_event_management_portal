import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import CountdownTimer from '../components/CountdownTimer';
import {
  Compass,
  Trophy,
  Award,
  Users,
  Building2,
  CalendarDays,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Image as ImageIcon
} from 'lucide-react';

export default function LandingPage() {
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [stats, setStats] = useState({
    events: 12,
    students: 145,
    registrations: 382,
    certificates: 214
  });
  const navigate = useNavigate();

  // 3D Parallax Tilt effect state and handlers
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    // Limit rotation to max 12 degrees for premium feeling
    const rotateX = -(y / (box.height / 2)) * 12;
    const rotateY = (x / (box.width / 2)) * 12;
    setTilt({ x: rotateX, y: rotateY });
  };
  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  useEffect(() => {
    const fetchLandingData = async () => {
      try {
        // Fetch events
        const eventsData = await api.get('/api/events');
        setUpcomingEvents(eventsData.slice(0, 3)); // show first 3

        // Fetch departments
        const deptsData = await api.get('/api/departments');
        setDepartments(deptsData);

        // Fetch gallery
        const galleryData = await api.get('/api/gallery');
        setGallery(galleryData.slice(0, 3));

        // Get aggregate metrics for landing display
        const resStats = await fetch('/api/dashboard/admin').then(r => r.json()).catch(() => null);
        if (resStats?.metrics) {
          setStats({
            events: resStats.metrics.totalEvents || 12,
            students: resStats.metrics.totalStudents || 145,
            registrations: resStats.metrics.totalRegistrations || 382,
            certificates: resStats.metrics.completedEvents || 214
          });
        }
      } catch (err) {
        console.error('Error fetching landing page data:', err);
      }
    };
    fetchLandingData();
  }, []);

  const featuredSponsors = [
    { name: 'Google Cloud', logo: 'https://img.icons8.com/color/48/google-logo.png' },
    { name: 'Microsoft', logo: 'https://img.icons8.com/color/48/microsoft.png' },
    { name: 'GitHub', logo: 'https://img.icons8.com/ios-glyphs/60/ffffff/github.png' },
    { name: 'Intel', logo: 'https://img.icons8.com/color/48/intel.png' },
    { name: 'Atlassian', logo: 'https://img.icons8.com/color/48/atlassian.png' }
  ];

  const testimonials = [
    {
      quote: "Participating in Ideathon 2026 was a turning point. The QR attendance scan was super quick, and I downloaded my certificate instantly!",
      name: "Shruti Sen",
      dept: "CSE, 3rd Year",
      prize: "Winner - Smart City Idea"
    },
    {
      quote: "The team registration was seamless. We got confirmation emails immediately and scanned our code on the day of contest. Excellent UX!",
      name: "Karthik Raja",
      dept: "ECE, 4th Year",
      prize: "Runner Up - ElectroQuiz"
    }
  ];

  return (
    <div className="relative overflow-hidden bg-slate-950 text-slate-100">
      {/* BACKGROUND DECORATIONS */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-600/10 blur-[120px] animate-pulse-slow"></div>
      <div className="absolute top-[40%] left-[-15%] w-[450px] h-[450px] rounded-full bg-violet-600/5 blur-[100px] animate-pulse-slow"></div>

      {/* HERO SECTION */}
      <section className="relative pt-12 pb-16 md:pt-24 md:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-12 items-center text-left">
          {/* Column 1: Info and CTA */}
          <div className="md:col-span-7 space-y-6">
            {/* Animated Tech Banner Tag */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-950/40 text-xs font-semibold text-indigo-300 animate-float">
              <Sparkles className="w-4.5 h-4.5 text-indigo-400" />
              <span>Seshadri Rao Gudlavalleru Engineering College</span>
            </div>

            {/* Premium Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Connect, Compete & Elevate with{' '}
              <span className="text-gradient-purple-blue glow-text-primary">
                SRGEC Connect
              </span>
            </h1>

            {/* Subtext */}
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl">
              Discover academic workshops, symposys, placement classes, induction programs, national hackathons, and branch-specific coding challenges. Seamlessly register teams, download QR entry codes, and claim verified digital certificates.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/events"
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold shadow-lg shadow-indigo-600/25 active:scale-95 transition-all flex items-center gap-2 glow-btn text-xs"
              >
                <span>Browse College Events</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3 rounded-xl border border-white/10 bg-slate-900/60 hover:bg-slate-800 text-slate-200 font-bold transition-all hover:border-white/20 active:scale-95 text-xs"
              >
                Join Student Portal
              </Link>
            </div>
          </div>

          {/* Column 2: 3D Parallax Campus Photo */}
          <div className="md:col-span-5 flex justify-center">
            <div
              className="relative w-full max-w-sm h-80 sm:h-96 rounded-2xl overflow-hidden shadow-2xl border border-white/10 transition-transform duration-100 ease-out cursor-pointer group"
              style={{
                transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1.02)`,
                transformStyle: 'preserve-3d'
              }}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              <img
                src="/college_bg.png"
                alt="SRGEC Main Campus"
                className="w-full h-full object-cover object-[27%_center] group-hover:scale-105 transition-transform duration-700"
              />
              {/* Overlay inside 3D Card */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent p-5 flex flex-col justify-end text-left select-none pointer-events-none">
                <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest bg-indigo-950/70 border border-indigo-500/20 px-2.5 py-1 rounded w-max">
                  SRGEC MAIN CAMPUS
                </span>
                <h3 className="text-base font-extrabold text-white pt-2 leading-tight">
                  Seshadri Rao Gudlavalleru Engineering College
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">Gudlavalleru, Andhra Pradesh</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS COUNT */}
      <section className="py-12 border-y border-white/5 bg-slate-900/40 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-1">
              <div className="flex justify-center text-indigo-400 mb-1">
                <CalendarDays className="w-6 h-6" />
              </div>
              <p className="text-3xl font-extrabold text-white">{stats.events}</p>
              <p className="text-xs uppercase text-slate-500 tracking-wider font-semibold">Active Events</p>
            </div>
            <div className="space-y-1">
              <div className="flex justify-center text-indigo-400 mb-1">
                <Users className="w-6 h-6" />
              </div>
              <p className="text-3xl font-extrabold text-white">{stats.students}</p>
              <p className="text-xs uppercase text-slate-500 tracking-wider font-semibold">Active Students</p>
            </div>
            <div className="space-y-1">
              <div className="flex justify-center text-indigo-400 mb-1">
                <TrendingUp className="w-6 h-6" />
              </div>
              <p className="text-3xl font-extrabold text-white">{stats.registrations}</p>
              <p className="text-xs uppercase text-slate-500 tracking-wider font-semibold">Registrations</p>
            </div>
            <div className="space-y-1">
              <div className="flex justify-center text-indigo-400 mb-1">
                <Award className="w-6 h-6" />
              </div>
              <p className="text-3xl font-extrabold text-white">{stats.certificates}</p>
              <p className="text-xs uppercase text-slate-500 tracking-wider font-semibold">Completed Events</p>
            </div>
          </div>
        </div>
      </section>

      {/* DEPARTMENTS CARD GRID */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold tracking-tight text-white">Academic Departments</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Discover events organized by various departments on the campus.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-9 gap-4">
          {departments.map((dept) => (
            <Link
              key={dept.id}
              to={`/events?department=${dept.code}`}
              className="glass-card p-4 rounded-xl flex flex-col items-center justify-center text-center group cursor-pointer hover:border-indigo-500/40"
            >
              <div className="h-10 w-10 rounded-lg bg-indigo-950/60 border border-indigo-500/20 text-indigo-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                <Building2 className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-200 mt-3 group-hover:text-white transition-colors">{dept.code}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* UPCOMING & FEATURED EVENTS */}
      <section className="py-20 bg-slate-900/30 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold tracking-tight text-white">Upcoming Events</h2>
              <p className="text-sm text-slate-400 max-w-md">
                Register before the deadline passes! Click on events to view rules and details.
              </p>
            </div>
            <Link
              to="/events"
              className="text-sm font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group"
            >
              <span>View All Events</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="empty-state-card py-16 text-center">
              <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No upcoming events listed at the moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {upcomingEvents.map((event) => (
                <div key={event.id} className="glass-card overflow-hidden rounded-2xl flex flex-col h-full border border-white/5">
                  {/* Poster image */}
                  <div className="h-48 overflow-hidden relative">
                    <img
                      src={event.posterImage}
                      alt={event.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-indigo-600 text-[10px] font-bold text-white uppercase tracking-wider">
                      {event.category}
                    </div>
                  </div>
                  {/* Details */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                        {event.department} &bull; {event.venue}
                      </span>
                      <h3 className="text-lg font-bold text-white leading-snug hover:text-indigo-300 transition-colors">
                        <Link to={`/events/${event.id}`}>{event.name}</Link>
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                        {event.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/5 pt-4">
                      {/* Deadline Countdown */}
                      <CountdownTimer deadline={event.registrationDeadline} />
                      <Link
                        to={`/events/${event.id}`}
                        className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group"
                      >
                        <span>Details</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* GALLERY PREVIEW */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white tracking-tight">Gallery Spotlight</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Take a look at snapshots of our campus events, project exhibitions, and award ceremonies.
          </p>
        </div>

        {gallery.length === 0 ? (
          <div className="empty-state-card py-10">
            <ImageIcon className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-slate-400 text-xs">No media files uploaded yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {gallery.map((item) => (
              <div key={item.id} className="relative group overflow-hidden rounded-xl border border-white/5 h-64 bg-slate-900">
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-90 p-4 flex flex-col justify-end">
                  <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-wider">{item.category}</span>
                  <h4 className="text-sm font-semibold text-white mt-1">{item.title}</h4>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* TESTIMONIALS */}
      <section className="py-20 bg-slate-900/40 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-white tracking-tight">Student Success Stories</h2>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Hear from our past event winners and coordinators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((t, idx) => (
              <div key={idx} className="glass-card p-8 rounded-2xl relative space-y-4">
                <span className="text-6xl text-indigo-600/30 font-serif absolute top-3 left-4 leading-none">“</span>
                <p className="text-sm text-slate-300 italic relative z-10 leading-relaxed pt-2">
                  {t.quote}
                </p>
                <div className="flex items-center justify-between border-t border-white/5 pt-4">
                  <div>
                    <h4 className="text-sm font-bold text-white">{t.name}</h4>
                    <p className="text-[10px] text-slate-400">{t.dept}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-indigo-950 text-indigo-300 font-bold text-[10px]">
                    {t.prize}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPONSORS */}
      <section className="py-16 border-t border-white/5 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
        <p className="text-xs uppercase font-bold text-slate-500 tracking-widest">Sponsored & Powered By</p>
        <div className="flex flex-wrap items-center justify-center gap-12 opacity-50 grayscale hover:opacity-85 transition-opacity">
          {featuredSponsors.map((sp, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <img src={sp.logo} alt={sp.name} className="h-6 w-auto" />
              <span className="text-sm font-bold text-white">{sp.name}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
