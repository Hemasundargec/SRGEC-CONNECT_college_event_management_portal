import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { api } from '../services/api';
import {
  Menu,
  X,
  User,
  LogOut,
  LayoutDashboard,
  Bell,
  Sun,
  Moon,
  Compass,
  Trophy,
  Megaphone,
  Image as ImageIcon,
  PhoneCall,
  Lock
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Hide mobile menu on location change
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    setNotifDropdownOpen(false);
  }, [location]);

  useEffect(() => {
    let interval;
    if (isAuthenticated) {
      const fetchNotifs = async () => {
        try {
          const res = await api.get('/api/dashboard/student');
          setNotifications(res.notifications || []);
        } catch (err) {
          console.error(err);
        }
      };
      fetchNotifs();
      // Poll notifications every 30s
      interval = setInterval(fetchNotifs, 30000);
    }
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const markNotificationsRead = async () => {
    try {
      await api.put('/api/dashboard/notifications/read', {});
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const toggleNotifDropdown = () => {
    setNotifDropdownOpen(!notifDropdownOpen);
    setProfileDropdownOpen(false);
    if (!notifDropdownOpen && notifications.some(n => !n.read)) {
      markNotificationsRead();
    }
  };

  const navLinks = [
    { name: 'Browse Events', path: '/events', icon: Compass },
    { name: 'Results', path: '/results', icon: Trophy },
    { name: 'Announcements', path: '/announcements', icon: Megaphone },
    { name: 'Gallery', path: '/gallery', icon: ImageIcon },
    { name: 'Contact Us', path: '/contact', icon: PhoneCall }
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/80 backdrop-blur-md dark:border-white/5 dark:bg-slate-950/80 light:bg-white/80 light:border-slate-200/50 text-slate-100 dark:text-slate-100 light:text-slate-800 transition-all duration-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2.5 group">
              <img
                src="/college_logo.png"
                alt="SRGEC Logo"
                className="h-10 w-10 object-contain rounded-full border border-white/10 p-0.5 bg-white shadow-md transition-transform group-hover:scale-105 duration-300"
              />
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent dark:from-white light:from-slate-900 light:to-indigo-600">
                SRGEC Connect
              </span>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`flex items-center gap-1.5 text-sm font-medium transition-all duration-200 hover:text-indigo-400
                    ${isActive 
                      ? 'text-indigo-400 border-b-2 border-indigo-500 pb-1 pt-0.5' 
                      : 'text-slate-300 dark:text-slate-300 light:text-slate-600'
                    }
                  `}
                >
                  <Icon className="w-4 h-4" />
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Action Area */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-white/10 hover:bg-white/5 dark:border-white/10 dark:hover:bg-white/5 light:border-slate-200 light:hover:bg-slate-100 text-slate-300 dark:text-slate-300 light:text-slate-600 transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notifications */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={toggleNotifDropdown}
                  className="p-2 rounded-lg border border-white/10 hover:bg-white/5 dark:border-white/10 dark:hover:bg-white/5 light:border-slate-200 light:hover:bg-slate-100 text-slate-300 dark:text-slate-300 light:text-slate-600 transition-colors relative"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 h-4 w-4 rounded-full bg-rose-500 text-[10px] font-bold flex items-center justify-center text-white ring-2 ring-slate-950">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-xl border border-white/10 bg-slate-900 p-2 shadow-2xl ring-1 ring-black/5 dark:bg-slate-900 light:bg-white light:border-slate-200 animate-slide-in">
                    <div className="px-4 py-2 font-bold text-sm border-b border-white/5 light:border-slate-200 flex justify-between text-slate-200 light:text-slate-800">
                      <span>Notifications</span>
                      {unreadCount > 0 && <span className="text-indigo-400 text-xs font-normal">{unreadCount} unread</span>}
                    </div>
                    <div className="max-h-60 overflow-y-auto py-1">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-6 text-center text-xs text-slate-500">
                          No notifications yet
                        </div>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            className={`px-4 py-3 rounded-lg text-xs transition-colors mb-1
                              ${notif.read 
                                ? 'bg-transparent text-slate-400 light:text-slate-500' 
                                : 'bg-indigo-950/20 border-l-2 border-indigo-500 text-slate-200 light:bg-indigo-50/50 light:text-slate-800'
                              }
                            `}
                          >
                            <p className="font-semibold">{notif.title}</p>
                            <p className="mt-0.5 opacity-90">{notif.message}</p>
                            <p className="mt-1 text-[9px] opacity-60">
                              {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Profile Dropdown */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setProfileDropdownOpen(!profileDropdownOpen);
                    setNotifDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-white/10 bg-slate-900/50 hover:bg-slate-800 dark:border-white/10 light:border-slate-200 light:hover:bg-slate-100 transition-colors"
                >
                  <div className="h-7 w-7 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white text-xs font-bold shadow-inner">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-medium text-slate-300 dark:text-slate-300 light:text-slate-700 max-w-[80px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                </button>

                {/* Profile drop list */}
                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 bg-slate-900 p-1 shadow-2xl ring-1 ring-black/5 dark:bg-slate-900 light:bg-white light:border-slate-200 animate-slide-in">
                    <div className="px-3 py-2 border-b border-white/5 light:border-slate-200 mb-1">
                      <p className="text-xs font-bold text-slate-200 light:text-slate-800 truncate">{user.name}</p>
                      <p className="text-[10px] text-slate-400 light:text-slate-500 truncate">{user.email}</p>
                    </div>

                    <Link
                      to={isAdmin ? '/admin' : '/dashboard'}
                      className="flex items-center gap-2 w-full px-3 py-2 text-left text-xs text-slate-300 hover:text-white hover:bg-white/5 light:text-slate-700 light:hover:bg-slate-100 light:hover:text-slate-900 rounded-lg transition-colors"
                    >
                      <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                      {isAdmin ? 'Admin Dashboard' : 'Student Portal'}
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/dashboard"
                        className="flex items-center gap-2 w-full px-3 py-2 text-left text-xs text-slate-300 hover:text-white hover:bg-white/5 light:text-slate-700 light:hover:bg-slate-100 light:hover:text-slate-900 rounded-lg transition-colors"
                      >
                        <User className="w-4 h-4 text-violet-400" />
                        My Registrations
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-3 py-2 text-left text-xs text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 rounded-lg transition-colors mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-300 dark:text-slate-300 light:text-slate-600 hover:text-white light:hover:text-indigo-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/login?signup=true"
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/20 transition-all active:scale-95 hover:shadow-indigo-600/30"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-1.5 rounded-lg border border-white/10 hover:bg-white/5 dark:border-white/10 light:border-slate-200 text-slate-300 dark:text-slate-300 light:text-slate-600 transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg border border-white/10 hover:bg-white/5 dark:border-white/10 light:border-slate-200 text-slate-300 dark:text-slate-300 light:text-slate-600 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/5 light:border-slate-200/50 bg-slate-950 p-4 space-y-3 shadow-2xl dark:bg-slate-950 light:bg-white animate-slide-in">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-2 p-2 rounded-xl text-sm font-semibold transition-all
                  ${isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
                    : 'text-slate-300 hover:bg-white/5 dark:text-slate-300 light:text-slate-700 light:hover:bg-slate-100'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                {link.name}
              </Link>
            );
          })}

          <hr className="border-white/5 dark:border-white/5 light:border-slate-200/50 my-2" />

          {isAuthenticated ? (
            <div className="space-y-2">
              <div className="flex items-center gap-3 px-2 py-1">
                <div className="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-bold shadow-inner">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-200 light:text-slate-800">{user.name}</p>
                  <p className="text-[10px] text-slate-400 light:text-slate-500">{user.email}</p>
                </div>
              </div>

              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="flex items-center gap-2 w-full p-2 text-sm text-slate-300 hover:bg-white/5 light:text-slate-700 light:hover:bg-slate-100 rounded-xl font-semibold"
              >
                <LayoutDashboard className="w-4 h-4 text-indigo-400" />
                Dashboard
              </Link>

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full p-2 text-sm text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 rounded-xl font-semibold text-left"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 pt-2">
              <Link
                to="/login"
                className="flex items-center justify-center py-2 px-3 rounded-xl border border-white/10 hover:bg-white/5 dark:border-white/10 light:border-slate-200 text-sm font-semibold text-center text-slate-300 dark:text-slate-300 light:text-slate-700 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/login?signup=true"
                className="flex items-center justify-center py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-bold text-center text-white shadow-lg transition-colors"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
