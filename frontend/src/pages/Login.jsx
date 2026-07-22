import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Lock, Mail, User, Phone, BookOpen, GraduationCap, Calendar, Compass } from 'lucide-react';
import { api } from '../services/api';

export default function Login() {
  const { login, register, isAuthenticated, isAdmin } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Mode: Sign In vs Sign Up
  const [isSignUp, setIsSignUp] = useState(false);
  const [departments, setDepartments] = useState([]);

  // Form inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('1');
  const [section, setSection] = useState('A');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If the URL has ?signup=true, default to signup tab
    if (searchParams.get('signup') === 'true') {
      setIsSignUp(true);
    }
  }, [searchParams]);

  // Fetch departments dynamically on page mount
  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await api.get('/api/departments');
        setDepartments(res);
        if (res.length > 0) setDepartment(res[0].code);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDepts();
  }, []);

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      if (isAdmin) {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Clean leading/trailing whitespaces (fixes copy-paste and mobile input bugs)
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();
    const cleanName = name.trim();
    const cleanRollNumber = rollNumber.trim();
    const cleanPhone = phone.trim();

    if (!cleanEmail || !cleanPassword) {
      return showToast('Please enter both email and password', 'warning');
    }

    setLoading(true);
    try {
      if (isSignUp) {
        if (!cleanName || !cleanRollNumber || !cleanPhone || !department || !year || !section) {
          setLoading(false);
          return showToast('Please fill in all registration fields', 'warning');
        }

        // Validate Email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(cleanEmail)) {
          setLoading(false);
          return showToast('Please enter a valid email address', 'warning');
        }

        // Validate Phone number (numeric only, 10 digits)
        const phoneRegex = /^\d{10}$/;
        if (!phoneRegex.test(cleanPhone)) {
          setLoading(false);
          return showToast('Phone number must contain only numbers and be exactly 10 digits', 'warning');
        }

        await register({
          name: cleanName,
          email: cleanEmail,
          password: cleanPassword,
          rollNumber: cleanRollNumber,
          phone: cleanPhone,
          department,
          year,
          section
        });
      } else {
        await login(cleanEmail, cleanPassword);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 relative overflow-hidden bg-slate-950">
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-indigo-600/10 rounded-full blur-[100px] animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/10 rounded-full blur-[100px] animate-pulse-slow"></div>

      <div className="w-full max-w-lg glass-card p-8 rounded-2xl relative z-10">
        {/* Toggle tabs */}
        <div className="flex gap-4 border-b border-white/5 pb-4 mb-6">
          <button
            onClick={() => setIsSignUp(false)}
            className={`flex-1 py-2 text-center text-sm font-bold border-b-2 transition-all duration-300
              ${!isSignUp
                ? 'border-indigo-500 text-white glow-text-primary'
                : 'border-transparent text-slate-400 hover:text-slate-200'
              }
            `}
          >
            Sign In
          </button>
          <button
            onClick={() => setIsSignUp(true)}
            className={`flex-1 py-2 text-center text-sm font-bold border-b-2 transition-all duration-300
              ${isSignUp
                ? 'border-indigo-500 text-white glow-text-primary'
                : 'border-transparent text-slate-400 hover:text-slate-200'
              }
            `}
          >
            Create Account
          </button>
        </div>

        {/* Title */}
        <div className="text-center mb-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-white">
            {isSignUp ? 'Join CampusConnect' : 'Sign in to CampusConnect'}
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {isSignUp 
              ? 'Enter your academic credentials to start registering' 
              : 'Log in using your college email address'
            }
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Roll Number</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. 22CSE015"
                    value={rollNumber}
                    onChange={(e) => setRollNumber(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none transition-colors uppercase"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">College Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                placeholder="e.g. student@college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {isSignUp && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <input
                      type="tel"
                      required
                      placeholder="10-digit number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Department</label>
                  <div className="relative">
                    <BookOpen className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                    >
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.code}>{dept.code}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Academic Year</label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                    >
                      <option value="1">1st Year</option>
                      <option value="2">2nd Year</option>
                      <option value="3">3rd Year</option>
                      <option value="4">4th Year</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Section</label>
                  <div className="relative">
                    <Compass className="absolute left-3.5 top-3 w-4 h-4 text-slate-500" />
                    <select
                      value={section}
                      onChange={(e) => setSection(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-white/10 rounded-xl text-sm focus:border-indigo-500 focus:outline-none transition-colors"
                    >
                      <option value="A">Section A</option>
                      <option value="B">Section B</option>
                      <option value="C">Section C</option>
                      <option value="D">Section D</option>
                      <option value="E">Section E</option>
                      <option value="F">Section F</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? 'Processing...' : isSignUp ? 'Create Student Account' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 border-t border-white/5 pt-4 text-center">
          <p className="text-xs text-slate-500">
            Forgot password? Contact central department office desk.
          </p>
        </div>
      </div>
    </div>
  );
}
