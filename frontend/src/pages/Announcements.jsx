import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Megaphone, Calendar, Search } from 'lucide-react';

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const data = await api.get('/api/announcements');
        setAnnouncements(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  const filteredAnnouncements = announcements.filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) ||
    a.content.toLowerCase().includes(search.toLowerCase()) ||
    a.department.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-950/20 text-xs font-semibold text-indigo-300">
            <Megaphone className="w-4 h-4" />
            <span>Campus Notice Board</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Central Announcements</h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Stay updated with schedules, exam registration alerts, and technical fest notifications.
          </p>
        </div>

        {/* Search */}
        <div className="relative max-w-md mx-auto">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search notifications, branch codes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none"
          />
        </div>

        {/* List */}
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 animate-pulse">Loading Notice Board...</div>
        ) : filteredAnnouncements.length === 0 ? (
          <div className="empty-state-card py-16 text-center">
            <Megaphone className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 text-xs">No active announcements matching coordinates.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredAnnouncements.map((item) => (
              <div key={item.id} className="glass-card p-6 rounded-2xl border border-white/5 bg-slate-900/10 flex flex-col md:flex-row justify-between items-start gap-4">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-950/40 border border-indigo-500/20 px-2 py-0.5 rounded">
                      {item.department}
                    </span>
                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white leading-snug">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-light">{item.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
