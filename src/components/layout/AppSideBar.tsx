'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS, UserRole } from '@/lib/auth/roles';

export function AppSidebar({ role, userName }: { role: UserRole; userName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const allowedLinks = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <>
      <button
        type="button"
        aria-label="Toggle navigation"
        onClick={() => setOpen(!open)}
        className="fixed top-3 left-3 z-50 rounded border bg-white p-2 md:hidden"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r bg-gray-900 text-white transition-transform md:static md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="border-b border-gray-800 p-4">
          <p className="text-lg font-bold">WorkSphere</p>
          <p className="text-xs text-gray-400">{userName} ({role})</p>
        </div>

        <nav aria-label="Primary Sidebar Navigation" className="space-y-1 p-4">
          {allowedLinks.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className={`block rounded px-3 py-2 text-sm ${
                  active ? 'bg-blue-600 font-semibold text-white' : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link href="/login" className="mt-6 block rounded border border-gray-700 px-3 py-2 text-center text-xs text-gray-300 hover:bg-gray-800">
            Switch Role
          </Link>
        </nav>
      </aside>
    </>
  );
}