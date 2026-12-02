'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_ITEMS, UserRole } from '@/lib/roles';

export function Sidebar({ role, name }: { role: UserRole; name: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const links = NAV_ITEMS.filter((i) => i.roles.includes(role));

  return (
    <>
      <button onClick={() => setOpen(!open)} aria-label="Toggle Menu" className="fixed top-3 left-3 z-50 rounded border bg-white px-3 py-1 md:hidden">
        Menu
      </button>
      <aside className={`fixed inset-y-0 left-0 z-40 w-60 bg-gray-900 p-4 text-white transition-transform md:static md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-4 border-b border-gray-700 pb-3">
          <p className="font-bold">WorkSphere</p>
          <p className="text-xs text-gray-400 capitalize">{name}</p>
        </div>
        <nav aria-label="Primary Navigation" className="space-y-1">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? 'page' : undefined}
              onClick={() => setOpen(false)}
              className={`block rounded px-3 py-2 text-sm ${pathname === item.href ? 'bg-blue-600 font-semibold' : 'text-gray-300 hover:bg-gray-800'}`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/login" className="mt-6 block rounded border border-gray-700 px-3 py-2 text-center text-xs text-gray-300">
            Switch Role
          </Link>
        </nav>
      </aside>
    </>
  );
}
