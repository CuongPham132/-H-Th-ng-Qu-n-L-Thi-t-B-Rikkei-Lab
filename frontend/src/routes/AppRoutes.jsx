import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout.jsx';
import EquipmentListPage from '../pages/EquipmentListPage.jsx';
import BorrowingListPage from '../pages/BorrowingListPage.jsx';
import FineListPage from '../pages/FineListPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Default route redirects to equipments list */}
        <Route path="/" element={<Navigate to="/equipments" replace />} />
        
        {/* Core screens for Part 1 */}
        <Route path="/equipments" element={<EquipmentListPage />} />
        <Route path="/borrowings" element={<BorrowingListPage />} />

        {/* Extension Module for Part 2: Fines Management */}
        <Route path="/fines" element={<FineListPage />} />
      </Route>

      {/* 404 Catch-All */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;
