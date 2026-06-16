'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ServerStatusBadge } from '../ui/ServerWakeup';
import { Orbit, Activity, ShieldAlert, BarChart3 } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: Activity },
    { href: '/detect', label: 'Image Detection', icon: ShieldAlert },
    { href: '/track', label: 'Video Tracking', icon: Orbit },
    { href: '/metrics', label: 'Performance', icon: BarChart3 },
  ];

  return (
    <nav className="fixed top-0 left-0 w-full h-16 bg-white/80 backdrop-blur-xl border-b border-gray-200/60 z-40 flex items-center justify-between px-6 shadow-sm">
      {/* Brand Logo */}
      <Link href="/dashboard" className="flex items-center gap-3 hover:opacity-90 transition-opacity">
        <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-xl text-indigo-500">
          <Orbit className="w-5 h-5 animate-spin-slow" style={{ animationDuration: '10s' }} />
        </div>
        <div>
          <span className="text-sm uppercase tracking-widest font-extrabold text-gray-900">Antigravity</span>
          <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Debris Tracker</p>
        </div>
      </Link>

      {/* Nav Links */}
      <div className="hidden md:flex items-center gap-1">
        {links.map(link => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Server Health Badge */}
      <div className="flex items-center gap-4">
        <ServerStatusBadge />
      </div>
    </nav>
  );
}
