import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ExternalLink, Calendar, Heart, Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-slate-950 text-slate-400 dark:bg-slate-950 dark:border-white/5 light:bg-slate-900 light:border-slate-800 text-sm transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/college_logo.png"
                alt="SRGEC Logo"
                className="h-9 w-9 object-contain rounded-full bg-white p-0.5 shadow-sm"
              />
              <span className="text-lg font-bold text-white tracking-tight">SRGEC Connect</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              SRGEC Connect is a premium event and scheduling portal built specifically for Seshadri Rao Gudlavalleru Engineering College to manage hackathons, classes, and placements.
            </p>
            <div className="flex gap-4 pt-2">
              {/* Mock Social Links */}
              <a href="#" className="h-8 w-8 rounded-lg bg-white/5 hover:bg-indigo-600 hover:text-white flex items-center justify-center transition-colors text-slate-400">
                <Mail className="w-4 h-4" />
              </a>
              <a href="#" className="h-8 w-8 rounded-lg bg-white/5 hover:bg-indigo-600 hover:text-white flex items-center justify-center transition-colors text-slate-400">
                <Calendar className="w-4 h-4" />
              </a>
              <a href="#" className="h-8 w-8 rounded-lg bg-white/5 hover:bg-indigo-600 hover:text-white flex items-center justify-center transition-colors text-slate-400">
                <Shield className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div>
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Core Directory</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/events" className="hover:text-indigo-400 transition-colors">Browse Events</Link>
              </li>
              <li>
                <Link to="/results" className="hover:text-indigo-400 transition-colors">Event Results</Link>
              </li>
              <li>
                <Link to="/announcements" className="hover:text-indigo-400 transition-colors">Latest Notices</Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-indigo-400 transition-colors">Media Gallery</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-indigo-400 transition-colors">Contact coordinators</Link>
              </li>
            </ul>
          </div>

          {/* Categories Shortlist */}
          <div>
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Event Types</h3>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/events?category=Hackathon" className="hover:text-indigo-400 transition-colors">Hackathons</Link>
              </li>
              <li>
                <Link to="/events?category=Coding Contest" className="hover:text-indigo-400 transition-colors">Coding Contests</Link>
              </li>
              <li>
                <Link to="/events?category=Workshop" className="hover:text-indigo-400 transition-colors">Tech Workshops</Link>
              </li>
              <li>
                <Link to="/events?category=Sports" className="hover:text-indigo-400 transition-colors">Sports Tournaments</Link>
              </li>
              <li>
                <Link to="/events?category=Cultural" className="hover:text-indigo-400 transition-colors">Cultural Festivals</Link>
              </li>
            </ul>
          </div>

          {/* Contact details */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">Campus Desk</h3>
            <div className="flex items-start gap-2.5 text-xs text-slate-500">
              <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>Administrative Block, Ground Floor, Central Office Desk</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-500">
              <Phone className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>+91 94440 12345</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-500">
              <Mail className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>support@campusconnect.edu</span>
            </div>
          </div>
        </div>

        <hr className="border-white/5 dark:border-white/5 light:border-slate-800 my-8" />

        {/* Bottom footer bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <div>
            &copy; {new Date().getFullYear()} CampusConnect. All rights reserved.
          </div>
          <div className="flex items-center gap-1">
            Built by SUNDAR with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 animate-pulse" /> for academic excellence.
          </div>
        </div>
      </div>
    </footer>
  );
}
