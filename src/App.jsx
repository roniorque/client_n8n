import * as React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { ReactRouterAppProvider } from '@toolpad/core/react-router';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import SettingsIcon from '@mui/icons-material/Settings';
import HistoryIcon from '@mui/icons-material/History';
import TryIcon from '@mui/icons-material/Try';
import { LinkedIn } from '@mui/icons-material';


const NAVIGATION = [
  {
    kind: 'header',
    title: 'Main items',
  },
  {
    segment: '/',
    title: 'Dashboard',
    icon: <DashboardIcon />,
  },
  {
    segment: 'chat',
    title: 'Chat',
    icon: <ChatBubbleOutlineIcon />,
    children: [
      {
        segment: 'main',
        title: 'Chat',
        icon: <TryIcon />,
      },
      {
        segment: 'history',
        title: 'History',
        icon: <HistoryIcon />,
      },
      {
        segment: 'settings',
        title: 'Settings',
        icon: <SettingsIcon />,
      },
    ],
  },
];

const BRANDING = {
  title: 'AI Publisher',
  logo: <LinkedIn fontSize="large" color="primary" />,
};

/**
 * Checks if a user is authenticated by looking for an 'authToken' in localStorage.
 * @returns {boolean} True if the token exists, otherwise false.
 */
const isAuthenticated = () => {
  // This logic remains the same.
  return Boolean(localStorage.getItem('authToken'));
};

/**
 * This component acts as the main layout for authenticated users.
 * It checks for authentication and either displays the protected content
 * or redirects to the login page.
 */
export default function App() {
  // --- Authentication Check ---
  // If the user is NOT authenticated, redirect them to the /login page.
  // The <Navigate> component from react-router-dom handles the redirection.
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  // --- Authenticated View ---
  // If the user IS authenticated, render the main application layout.
  // The <Outlet /> component will render the matched child route from your main.jsx.
  return (
    <ReactRouterAppProvider navigation={NAVIGATION} branding={BRANDING}>
      <Outlet />
    </ReactRouterAppProvider>
  );
}