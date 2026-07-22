import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import CountdownTimer from '../components/CountdownTimer';
import { Search, SlidersHorizontal, BookOpen, Calendar, MapPin, ArrowRight, Award } from 'lucide-react';

export default function EventsBrowser() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedDept, setSelectedDept] = useState(searchParams.get('department') || 'All');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');

  const categories = [
    'All',
    'Technical',
    'Non Technical',
    'Workshop',
    'Hackathon',
    'Seminar',
    'Project Expo',
    'Coding Contest',
    'Quiz',
    'Poster Presentation',
    'Paper Presentation',
    'Sports',
    'Cultural'
  ];

  // Fetch departments
  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await api.get('/api/departments');
        setDepartments(res);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDepts();
  }, []);

  // Fetch events based on filters
  const fetchFilteredEvents = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (selectedDept !== 'All') queryParams.append('department', selectedDept);
      if (selectedCategory !== 'All') queryParams.append('category', selectedCategory);
      if (search) queryParams.append('search', search);

      const data = await api.get(`/api/events?${queryParams.toString()}`);
      setEvents(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredEvents();
    // Sync filters into URL search params
    const params = {};
    if (selectedDept !== 'All') params.department = selectedDept;
    if (selectedCategory !== 'All') params.category = selectedCategory;
    if (search) params.search = search;
    setSearchParams(params);
  }, [selectedDept, selectedCategory, search]);

  const handleClearFilters = () => {
    setSearch('');
    setSelectedDept('All');
    setSelectedCategory('All');
  };

  return (
    <div className="min-h-screen bg-slate-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold text-white">Campus Events Directory</h1>
          <p className="text-xs text-slate-400">
            Browse upcoming workshops, coding competitions, hackathons, and cultural meets.
          </p>
        </div>

        {/* FILTERS BAR */}
        <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto flex-1">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search event name, coordinator, venue..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Department Filter */}
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.code}>{dept.code}</option>
                ))}
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="All">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {(search || selectedDept !== 'All' || selectedCategory !== 'All') && (
            <button
              onClick={handleClearFilters}
              className="text-xs font-semibold text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* EVENTS LIST */}
        {loading ? (
          /* Skeletons */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div key={n} className="glass-card animate-pulse rounded-2xl h-80 bg-slate-900/50"></div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state-card py-20 text-center">
            <BookOpen className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-slate-300">No events found</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              We couldn't find any events matching your selected filter parameters. Adjust filters to search again.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {events.map((event) => (
              <div key={event.id} className="glass-card overflow-hidden rounded-2xl flex flex-col h-full border border-white/5 bg-slate-900/10">
                {/* Poster img */}
                <div className="h-44 overflow-hidden relative">
                  <img
                    src={event.posterImage}
                    alt={event.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 px-2 py-0.5 rounded bg-indigo-600 font-bold text-[9px] text-white uppercase tracking-wider">
                    {event.category}
                  </div>
                </div>

                {/* Info body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-950/40 border border-indigo-500/20 px-2 py-0.5 rounded">
                        {event.department}
                      </span>
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded 
                        ${event.status === 'upcoming' ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/20' : ''}
                        ${event.status === 'ongoing' ? 'bg-amber-950/60 text-amber-400 border border-amber-500/20' : ''}
                        ${event.status === 'completed' ? 'bg-slate-950 text-slate-400 border border-white/5' : ''}
                      `}>
                        {event.status}
                      </span>
                    </div>

                    <h3 className="text-md font-bold text-white leading-snug hover:text-indigo-300 transition-colors">
                      <Link to={`/events/${event.id}`}>{event.name}</Link>
                    </h3>

                    {/* Meta rows */}
                    <div className="space-y-1.5 pt-1 text-[11px] text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span>{new Date(event.date).toLocaleDateString()} at {event.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate">{event.venue}</span>
                      </div>
                      {event.prizes && (
                        <div className="flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="truncate text-amber-300 font-medium">{event.prizes}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                    {/* Countdown Timer */}
                    <CountdownTimer deadline={event.registrationDeadline} />
                    <Link
                      to={`/events/${event.id}`}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 group"
                    >
                      <span>View details</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
