// src/routes/AppRoutes.tsx

import { useEffect } from 'react';
import { Routes } from 'react-router-dom';
import PublicRoutes from './PublicRoutes';
import DashboardRoutes from './DashboardRoutes';
import AdminRoutes from './AdminRoutes';
import BeauRoutes from './BeauRoutes';
import TeamRoutes from './TeamRoutes';

export default function SecondaryRoutes() {
  useEffect(() => {
    const id = 'iobs-secondary-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id; link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,wght@0,600;0,700;1,600;1,700&family=Montserrat:wght@400;500;600&family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap';
    document.head.appendChild(link);
  }, []);
  return (
    <Routes>
      {PublicRoutes()}
      {BeauRoutes()}
      {DashboardRoutes()}
      {TeamRoutes()}
      {AdminRoutes()}
    </Routes>
  );
}
