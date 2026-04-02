'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/AuthProvider';
import { LayoutDashboard, Receipt, Users, LogOut } from 'lucide-react';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout, loading } = useAuth();
  const pathname = usePathname();

  if (loading) return <div className="flex h-screen items-center justify-center">Loading...</div>;
  if (!user) return null;

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'analyst', 'viewer'] },
    { href: '/transactions', label: 'Transactions', icon: Receipt, roles: ['admin', 'analyst'] },
    { href: '/users', label: 'Users', icon: Users, roles: ['admin'] },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-lime-500">FinanceApp</h1>
          <p className="text-sm text-gray-500 mt-1 capitalize">{user.name} ({user.role})</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          {links.filter(l => l.roles.includes(user.role)).map(link => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link key={link.href} href={link.href} className={clsx("flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-sm font-medium", active ? "bg-lime-50 text-lime-600" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900")}>
                <Icon size={18} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button onClick={logout} className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-all">
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-8">
        {children}
      </main>
    </div>
  );
}
