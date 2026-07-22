import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export default function CountdownTimer({ deadline, label = 'Registration Ends In' }) {
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const difference = +new Date(deadline) - +new Date();
    let timeLeft = {};

    if (difference > 0) {
      timeLeft = {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      };
    } else {
      timeLeft = { closed: true };
    }

    return timeLeft;
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [deadline]);

  if (timeLeft.closed) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-300 font-bold text-xs">
        <Clock className="w-4 h-4 shrink-0" />
        <span>Closed</span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider flex items-center gap-1">
        <Clock className="w-3.5 h-3.5 text-indigo-400" />
        {label}
      </span>
      <div className="flex gap-2">
        {timeLeft.days > 0 && (
          <div className="flex flex-col items-center">
            <span className="text-sm font-bold text-indigo-300 bg-indigo-950/40 border border-indigo-500/20 px-1.5 py-0.5 rounded leading-none">
              {timeLeft.days}
            </span>
            <span className="text-[8px] text-slate-500 mt-0.5">d</span>
          </div>
        )}
        <div className="flex flex-col items-center">
          <span className="text-sm font-bold text-indigo-300 bg-indigo-950/40 border border-indigo-500/20 px-1.5 py-0.5 rounded leading-none">
            {timeLeft.hours.toString().padStart(2, '0')}
          </span>
          <span className="text-[8px] text-slate-500 mt-0.5">h</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-sm font-bold text-indigo-300 bg-indigo-950/40 border border-indigo-500/20 px-1.5 py-0.5 rounded leading-none">
            {timeLeft.minutes.toString().padStart(2, '0')}
          </span>
          <span className="text-[8px] text-slate-500 mt-0.5">m</span>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-sm font-bold text-rose-400 bg-rose-950/30 border border-rose-500/20 px-1.5 py-0.5 rounded leading-none animate-pulse">
            {timeLeft.seconds.toString().padStart(2, '0')}
          </span>
          <span className="text-[8px] text-slate-500 mt-0.5">s</span>
        </div>
      </div>
    </div>
  );
}
