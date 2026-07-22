import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Award, Trophy, Search, Sparkles } from 'lucide-react';

export default function Results() {
  const [results, setResults] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const data = await api.get('/api/results');
        setResults(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, []);

  const filteredResults = results.filter(r =>
    r.eventName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.winnerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.winnerDept.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-500/20 bg-amber-950/20 text-xs font-semibold text-amber-300">
            <Trophy className="w-4 h-4" />
            <span>Honors & Achievements</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Event Results & Winners</h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Congratulating students and teams for their outstanding technical and creative designs.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md mx-auto">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search event name, winner name, branch..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-white/10 rounded-xl text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* List of Results */}
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 animate-pulse">Loading honors spec sheets...</div>
        ) : filteredResults.length === 0 ? (
          <div className="empty-state-card py-16 text-center">
            <Award className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 text-xs">No event results published matching filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredResults.map((res) => (
              <div key={res.id} className="glass-card p-6 rounded-2xl border border-white/5 space-y-4 bg-slate-900/5 relative overflow-hidden">
                {/* Visual Seal Overlay */}
                <div className="absolute right-[-10px] top-[-10px] opacity-10">
                  <Trophy className="w-28 h-28 text-amber-500" />
                </div>

                <div className="space-y-1 relative z-10">
                  <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest bg-amber-950/40 border border-amber-500/20 px-2 py-0.5 rounded">
                    {res.winnerDept}
                  </span>
                  <h3 className="text-md font-bold text-white leading-tight mt-2">{res.eventName}</h3>
                  {res.projectName && res.projectName !== 'N/A' && (
                    <p className="text-[11px] text-indigo-300 font-semibold">Project: "{res.projectName}"</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 text-xs relative z-10">
                  <div className="space-y-1 bg-amber-950/10 border border-amber-500/10 p-3 rounded-xl">
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400" />
                      <span>🥇 Winner</span>
                    </p>
                    <p className="font-bold text-slate-200">{res.winnerName}</p>
                    <p className="text-[9px] text-slate-500">{res.winnerRollNumber}</p>
                  </div>

                  <div className="space-y-1 bg-slate-950/40 border border-white/5 p-3 rounded-xl">
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <span>🥈 Runner-Up</span>
                    </p>
                    <p className="font-bold text-slate-200">{res.runnerName}</p>
                    <p className="text-[9px] text-slate-500">{res.runnerRollNumber}</p>
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3 text-[10px] text-slate-400 flex justify-between relative z-10">
                  <span>Award Allocation:</span>
                  <span className="font-bold text-amber-400 uppercase tracking-wide">{res.prizeDetails}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
