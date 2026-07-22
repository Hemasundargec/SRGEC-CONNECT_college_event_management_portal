import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Mail, Phone, MapPin, Building, ShieldAlert, Compass } from 'lucide-react';

export default function Contact() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchContacts = async () => {
      try {
        const data = await api.get('/api/contacts');
        setContacts(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchContacts();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-950/20 text-xs font-semibold text-indigo-300">
            <Compass className="w-4 h-4" />
            <span>Campus Directory Help</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">Department coordinators & Desks</h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Locate department blocks, reach faculty representatives, or contact student coordinators.
          </p>
        </div>

        {/* Contacts Grid */}
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 animate-pulse">Querying desk databases...</div>
        ) : contacts.length === 0 ? (
          <div className="empty-state-card py-16 text-center">
            <ShieldAlert className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 text-xs">No active contacts logged in central index.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {contacts.map((c) => (
              <div key={c.id} className="glass-card p-6 rounded-2xl border border-white/5 bg-slate-900/10 space-y-5 flex flex-col justify-between">
                
                {/* Title */}
                <div className="space-y-1">
                  <div className="h-10 w-10 rounded-xl bg-indigo-950/60 border border-indigo-500/20 text-indigo-400 flex items-center justify-center">
                    <Building className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white uppercase tracking-wide pt-2">{c.department} Desk</h3>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span>{c.officeLocation || 'Main Block'}</span>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-3 pt-2 text-xs border-t border-white/5">
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Faculty Representative</p>
                    <p className="font-bold text-slate-200">{c.facultyCoordinator}</p>
                  </div>
                  {c.studentCoordinator && (
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Student Lead</p>
                      <p className="font-bold text-slate-200">{c.studentCoordinator}</p>
                    </div>
                  )}
                </div>

                {/* Communications */}
                <div className="border-t border-white/5 pt-4 space-y-2 text-xs text-indigo-300">
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span>{c.phone}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="truncate">{c.email}</span>
                  </p>
                </div>

              </div>
            ))}
          </div>
        )}

        {/* Global Help box */}
        <div className="glass-panel p-8 rounded-2xl text-center space-y-3 border border-white/5 max-w-xl mx-auto">
          <h4 className="text-sm font-bold text-white">Central Campus Helpline</h4>
          <p className="text-xs text-slate-400 leading-relaxed font-light">
            Having trouble registering or scan verifications? Please reach the administrative main office coordinates during working hours (09:00 AM - 04:30 PM).
          </p>
          <div className="flex justify-center gap-6 text-xs font-mono pt-2 text-slate-300">
            <span>📞 Ext: 104-500</span>
            <span>✉️ campusconnect@college.edu</span>
          </div>
        </div>

      </div>
    </div>
  );
}
