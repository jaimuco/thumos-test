'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export default function Nav() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    {
      label: "Today's Actions",
      href: '/',
      icon: '🔥',
    },
    {
      label: 'Pipeline',
      href: '/pipeline',
      icon: '📊',
    },
    {
      label: 'Deadlines',
      href: '/deadlines',
      icon: '📅',
    },
    {
      label: 'Territory',
      href: '/territory',
      icon: '🗺️',
    },
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 md:hidden text-[#F5F0E8] p-2 bg-[#1A1A1A] rounded border border-[#222222]"
      >
        {isOpen ? '✕' : '☰'}
      </button>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <nav
        className={`
          fixed md:relative w-64 h-screen bg-[#111111] border-r border-[#222222] p-6 flex flex-col z-40
          transition-transform duration-300 md:translate-x-0
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Branding */}
        <div className="mb-8 pt-8 md:pt-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">🔥</span>
            <h1 className="text-xl font-bold text-[#F5F0E8]">THUMOS</h1>
          </div>
          <p className="text-xs text-[#888888]">Gym CRM</p>
        </div>

        {/* Navigation Links */}
        <div className="flex-1 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                ${
                  isActive(item.href)
                    ? 'bg-[#C41E1E] text-[#F5F0E8]'
                    : 'text-[#888888] hover:text-[#F5F0E8] hover:bg-[#1A1A1A]'
                }
              `}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-[#222222] pt-4 text-xs text-[#888888]">
          <p>Phase 1 Local</p>
        </div>
      </nav>
    </>
  );
}
