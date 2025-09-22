import * as React from 'react';
import { Outlet } from 'react-router';
//import { DashboardLayout } from '@toolpad/core/DashboardLayout';
import DashboardLayout from './dashboard_layout';

export default function Layout() {
  return (
    <DashboardLayout>
        <Outlet />
    </DashboardLayout>
  );
}
