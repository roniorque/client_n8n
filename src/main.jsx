import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AppProvider } from '@toolpad/core/AppProvider';
import { createTheme } from '@mui/material/styles';
import './index.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import { StrictMode } from 'react';
import App from './App.jsx';
import Login from './pages/Login.jsx';

const Layout = lazy(() => import('./layouts/dashboard.jsx'));
const Homepage = lazy(() => import('./pages/Homepage.jsx'));
const Chat = lazy(() => import('./pages/Chat.jsx'));
const History = lazy(() => import('./pages/History.jsx'));
const Settings = lazy(() => import('./pages/Settings.jsx'));

const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'data-toolpad-color-scheme' },
  colorSchemes: { light: true, dark: true },
});

const suspense = (el, fallbackHeight = 120) => (
  <Suspense fallback={<div style={{ padding: 24, minHeight: fallbackHeight }}>Loading…</div>}>
    {el}
  </Suspense>
);

const router = createBrowserRouter([
  { path: '/login', Component: Login },
  {
    Component: App,
    children: [
      {
        path: '/',
        Component: () => suspense(<Layout />),
        children: [
          { index: true, Component: () => suspense(<Homepage />, 60) },
          {
            path: 'chat',
            children: [
              { index: true, element: <Navigate to="main" replace /> },
              { path: 'main', Component: () => suspense(<Chat />) },
              { path: 'history/session/:sessionId', Component: () => suspense(<Chat />) }, // Add this route
              { path: 'history', Component: () => suspense(<History />) },
              { path: 'settings', Component: () => suspense(<Settings />) },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    Component: () => (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <h1>404 - Page Not Found</h1>
        <p>The page you're looking for doesn't exist.</p>
        <a href="/">Go back to homepage</a>
      </div>
    ),
  },
]);

const container = document.getElementById('root');
let root = window.__appRoot;
if (!root) {
  root = createRoot(container);
  window.__appRoot = root;
}

root.render(
  <StrictMode>
  <AppProvider theme={theme}>
    <RouterProvider router={router} />
  </AppProvider>
  </StrictMode>
);
