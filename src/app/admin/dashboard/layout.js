'use client';

import { Header } from '@/components/layout/Header';

export default function AdminDashboardLayout({ children }) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
