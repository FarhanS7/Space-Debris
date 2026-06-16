'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, ShieldAlert, Orbit, BarChart3 } from 'lucide-react';

export function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: '/dashboard', label: 'System Dashboard', icon: Activity },
    { href: '/detect', label: 'Image Detection', icon: ShieldAlert },
    { href: '/track', label: 'Video Tracking', icon: Orbit },
    { href: '/metrics', label: 'Model Performance', icon: BarChart3 },
  ];

  return (
    <aside className="fixed left-0 top-16 w-64 h-[calc(100vh-4rem)] border-r border-gray-200/60 bg-white p-6 hidden lg:flex flex-col gap-6">
      <div>
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Mission Operations</p>
      </div>
      <nav className="flex flex-col gap-1.5 flex-grow">
        {menuItems.map(item => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-gray-100 pt-6">
        <p className="text-[10px] text-gray-400 font-medium leading-relaxed uppercase tracking-wider">
          System Active
        </p>
      </div>
    </aside>
  );
}
