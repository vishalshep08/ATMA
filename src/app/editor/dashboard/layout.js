'use client';

import { Header } from '@/components/layout/Header';

export default function EditorDashboardLayout({ children }) {
  return (
    <>
      <Header />
      {children}
    </>
  );
}
