import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Image as ImageIcon, Search } from 'lucide-react';

export default function Gallery() {
  const [gallery, setGallery] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const data = await api.get('/api/gallery');
        setGallery(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const categories = ['All', 'Hackathon', 'Sports', 'Cultural', 'Project Expo'];

  const filteredGallery = selectedFilter === 'All'
    ? gallery
    : gallery.filter(item => item.category.toLowerCase() === selectedFilter.toLowerCase());

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-950/20 text-xs font-semibold text-indigo-300">
            <ImageIcon className="w-4 h-4" />
            <span>Campus Media Archives</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Event Media Gallery</h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Glimpses of active coding battles, project displays, cultural stages, and sports runs.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex flex-wrap justify-center gap-2 border-b border-white/5 pb-6">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedFilter(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer
                ${selectedFilter === cat
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                }
              `}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Mosaic Grid */}
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 animate-pulse">Loading photography portfolio...</div>
        ) : filteredGallery.length === 0 ? (
          <div className="empty-state-card py-16 text-center">
            <ImageIcon className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 text-xs">No spotlights captured for this album.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredGallery.map((item) => (
              <div key={item.id} className="relative group overflow-hidden rounded-2xl border border-white/5 h-64 bg-slate-900 bg-cover">
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent p-6 flex flex-col justify-end">
                  <span className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest bg-indigo-950/50 border border-indigo-500/20 px-2 py-0.5 rounded w-max">
                    {item.category}
                  </span>
                  <h4 className="text-sm font-semibold text-white mt-2 leading-snug">{item.title}</h4>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
