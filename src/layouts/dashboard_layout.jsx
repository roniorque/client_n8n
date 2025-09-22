import * as React from 'react';
import PropTypes from 'prop-types';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import MenuList from '@mui/material/MenuList';
import MenuItem from '@mui/material/MenuItem';
import ListItemText from '@mui/material/ListItemText';
import ListItemIcon from '@mui/material/ListItemIcon';
import Avatar from '@mui/material/Avatar';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import { createTheme } from '@mui/material/styles';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import TryIcon from '@mui/icons-material/Try';
import SettingsIcon from '@mui/icons-material/Settings';
import HistoryIcon from '@mui/icons-material/History';
import ChatIcon from '@mui/icons-material/Chat';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import DeleteIcon from '@mui/icons-material/Delete';
import { DashboardLayout, ThemeSwitcher } from '@toolpad/core/DashboardLayout';
import {
  Account,
  AccountPreview,
  AccountPopoverFooter,
  SignOutButton,
} from '@toolpad/core/Account';
import { ReactRouterAppProvider } from '@toolpad/core/react-router';
import { Outlet } from 'react-router';
import { LinkedIn }from '@mui/icons-material';
import api from '../services/api'; 
import { useNavigate } from 'react-router-dom';

// Global state for managing delete menus
const sessionMenuState = {
  anchors: {},
  setAnchor: (sessionId, element) => {
    sessionMenuState.anchors[sessionId] = element;
  },
  getAnchor: (sessionId) => sessionMenuState.anchors[sessionId] || null,
  clearAnchor: (sessionId) => {
    delete sessionMenuState.anchors[sessionId];
  }
};

// Component for handling session delete menus
function SessionDeleteMenu() {
  const [menuStates, setMenuStates] = React.useState({});

  React.useEffect(() => {
    // Function to handle menu button clicks
    const handleMenuButtonClick = (event) => {
      const button = event.target.closest('.session-menu-button');
      const sessionId = button?.getAttribute('data-session-id');
      if (sessionId) {
        event.preventDefault();
        event.stopPropagation();
        
        setMenuStates(prev => ({
          ...prev,
          [sessionId]: {
            anchorEl: button,
            open: true
          }
        }));
      }
    };

    const handleDeleteClick = (event) => {
     
          window.chatSessionManager.deleteSession(sessionId);
        
        
        setMenuStates(prev => ({
          ...prev,
          [sessionId]: { anchorEl: null, open: false }
        }));
      }
    ;

    // Add global event listeners
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('session-menu-button') || e.target.closest('.session-menu-button')) {
        handleMenuButtonClick(e);
      }
    });

    // Add styles for hover effect
    const style = document.createElement('style');
    style.textContent = `
      .nav-session-item {
        position: relative !important;
      }
      
      .nav-session-item .session-menu-button {
        position: absolute !important;
        right: 8px !important;
        top: 50% !important;
        transform: translateY(-50%) !important;
        opacity: 0 !important;
        transition: opacity 0.2s ease !important;
        background: none !important;
        border: none !important;
        cursor: pointer !important;
        padding: 4px !important;
        border-radius: 4px !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        width: 24px !important;
        height: 24px !important;
        z-index: 10 !important;
      }
      
      .nav-session-item:hover .session-menu-button {
        opacity: 1 !important;
      }
      
      .nav-session-item .session-menu-button:hover {
        background-color: rgba(0, 0, 0, 0.04) !important;
      }
      
      [data-toolpad-color-scheme="dark"] .nav-session-item .session-menu-button:hover {
        background-color: rgba(255, 255, 255, 0.08) !important;
      }
      
      .session-menu-button svg {
        width: 16px !important;
        height: 16px !important;
        fill: currentColor !important;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.removeEventListener('click', handleMenuButtonClick);
      document.removeEventListener('click', handleDeleteClick);
      if (style.parentNode) {
        style.parentNode.removeChild(style);
      }
    };
  }, []);

  // Close menu when clicking outside
  const handleMenuClose = (sessionId) => {
    setMenuStates(prev => ({
      ...prev,
      [sessionId]: { anchorEl: null, open: false }
    }));
  };

  return (
    <>
      {Object.entries(menuStates).map(([sessionId, state]) => (
        state.open && (
          <Menu
            key={sessionId}
            anchorEl={state.anchorEl}
            open={state.open}
            onClose={() => handleMenuClose(sessionId)}
            anchorOrigin={{
              vertical: 'bottom',
              horizontal: 'right',
            }}
            transformOrigin={{
              vertical: 'top',
              horizontal: 'right',
            }}
            PaperProps={{
              sx: {
                mt: 0.5,
                minWidth: '120px',
              },
            }}
          >
            <MenuItem 
              onClick={() => {
                
                  window.chatSessionManager.deleteSession(sessionId);
                
                handleMenuClose(sessionId);
              }}
              sx={{ py: 1 }}
            >
              <ListItemIcon>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6,19c0,1.1 0.9,2 2,2h8c1.1,0 2,-0.9 2,-2V7H6V19zM19,4h-3.5l-1,-1h-5l-1,1H5v2h14V4z"/>
                </svg>
              </ListItemIcon>
              <ListItemText primary="Delete" />
            </MenuItem>
          </Menu>
        )
      ))}
    </>
  );
}

function useChatSessions() {
  const [sessions, setSessions] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);

  const fetchSessions = React.useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/chat/sessions');
      
      if (response.data.success && response.data.sessions) {
        setSessions(response.data.sessions);
      } else {
        setError('Failed to fetch chat sessions');
        setSessions([]);
      }
    } catch (error) {
      console.error('Error fetching chat sessions:', error);
      setError('Failed to load chat sessions');
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const addNewSession = React.useCallback((newSession) => {
    setSessions(prevSessions => {
      // Check if session already exists
      const exists = prevSessions.some(session => 
        session.session_id === newSession.session_id
      );
      
      if (!exists) {
        // Add new session at the beginning of the list
        return [newSession, ...prevSessions];
      }
      
      return prevSessions;
    });
  }, []);

  const updateSession = React.useCallback((sessionId, updates) => {
    setSessions(prevSessions => 
      prevSessions.map(session => 
        session.session_id === sessionId 
          ? { ...session, ...updates }
          : session
      )
    );
  }, []);

  const deleteSession = React.useCallback(async (sessionId) => {
    try {
      const response = await api.delete(`/chat/session/${sessionId}`);
      
      if (response.data.success) {
        // Remove the session from the local state
        setSessions(prevSessions => 
          prevSessions.filter(session => session.session_id !== sessionId)
        );
        
        // If we're currently viewing the deleted session, navigate away
        if (window.location.pathname.includes(`/session/${sessionId}`)) {
          window.history.pushState(null, '', '/chat/main');
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
        
        return true;
      } else {
        console.error('Failed to delete session:', response.data.message);
        return false;
      }
    } catch (error) {
      console.error('Error deleting session:', error);
      return false;
    }
  }, []);

  React.useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  return { 
    sessions, 
    loading, 
    error, 
    refetch: fetchSessions,
    addNewSession,
    updateSession,
    deleteSession
  };
}

function createNavigation(sessions, sessionsLoading) {
  const historyChildren = [];

  if (!sessionsLoading && sessions.length > 0) {
    const sessionItems = sessions.slice(0, 8).map((session, index) => {
      // Add menu button to session title
      const titleWithMenu = (
        <div className="nav-session-item" style={{ display: 'flex', alignItems: 'center', width: '100%', position: 'relative' }}>
          <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {session.title || `Chat ${index + 1}`}
          </span>
          <button 
            className="session-menu-button"
            data-session-id={session.session_id}
            title="More options"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6,10c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2zM18,10c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2zM12,10c-1.1,0 -2,0.9 -2,2s0.9,2 2,2 2,-0.9 2,-2 -0.9,-2 -2,-2z"/>
            </svg>
          </button>
        </div>
      );

      return {
        segment: `session/${session.session_id || index}`,
        title: titleWithMenu,
        icon: <ChatIcon />,
      };
    });
    
    historyChildren.push(...sessionItems);
    
    if (sessions.length > 8) {
      historyChildren.push({
        segment: 'all-sessions',
        title: `View All (${sessions.length})`,
        icon: <HistoryIcon />,
      });
    }
  }

  return [
    {
      kind: 'header',
      title: 'Main items',
    },
    {
      segment: '',  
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
          title: 'New Chat',
          icon: <TryIcon />,
        },
        {
          segment: 'history',
          title: 'History',
          icon: <HistoryIcon />,
          children: historyChildren,
        },
        {
          segment: 'settings',
          title: 'Settings',
          icon: <SettingsIcon />,
        },
      ]
    },
  ];
}

const demoTheme = createTheme({
  cssVariables: {
    colorSchemeSelector: 'data-toolpad-color-scheme',
  },
  colorSchemes: { light: true, dark: true },
  breakpoints: {
    values: {
      xs: 0,
      sm: 600,
      md: 600,
      lg: 1200,
      xl: 1536,
    },
  },
});

function CustomToolbarActions() {
  return (
    <Stack direction="row" alignItems="center">
      <ThemeSwitcher />
    </Stack>
  );
}

function AccountSidebarPreview(props) {
  const { handleClick, open, mini } = props;
  return (
    <Stack direction="column" p={0}>
      <Divider />
      <AccountPreview
        variant={mini ? 'condensed' : 'expanded'}
        handleClick={handleClick}
        open={open}
      />
    </Stack>
  );
}

AccountSidebarPreview.propTypes = {
  /**
   * The handler used when the preview is expanded
   */
  handleClick: PropTypes.func,
  mini: PropTypes.bool.isRequired,
  /**
   * The state of the Account popover
   * @default false
   */
  open: PropTypes.bool,
};

function SidebarFooterAccountPopover() {
  const [accounts, setAccounts] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(null);
  const [switching, setSwitching] = React.useState(false);

  React.useEffect(() => {
    async function fetchAccounts() {
      try {
        setLoading(true);
        setError(null);
        
        const response = await api.get('/api/users');
        
        if (response.data.success && response.data.users) {
          const transformedAccounts = response.data.users.map((user, index) => ({
            id: user.linkedin_id || index + 1,
            name: `${user.first_name} ${user.last_name}`,
            email: user.email,
            image: user.profile_picture || '',
            color: `hsl(${(index * 137.5) % 360}, 50%, 50%)`,
            projects: []
          }));
          
          setAccounts(transformedAccounts);
        } else {
          setError('Failed to fetch accounts');
        }
      } catch (error) {
        console.error('Error fetching accounts:', error);
        setError('Failed to load accounts');
        setAccounts([]);
      } finally {
        setLoading(false);
      }
    }

    fetchAccounts();
  }, []);

  const handleAccountClick = async (account) => {
    try {
      setSwitching(true);
      console.log('Switching to account:', account);

      // Call the switch account endpoint
      const response = await api.post('/api/user/switch', {
        linkedin_id: account.id
      });

      if (response.data.success || response.data.switched) {
        console.log('Account switched successfully:', response.data);
        
        // Update localStorage with new user info
        const newUserInfo = {
          id: response.data.user.id,
          first_name: response.data.user.firstName,
          last_name: response.data.user.lastName,
          email: response.data.user.email,
          profile_picture: response.data.user.profilePicture
        };
        
        localStorage.setItem('user_info', JSON.stringify(newUserInfo));
        
        // Reload the page to refresh the entire app state with new user
        window.location.reload();
        
      } else {
        throw new Error(response.data.error || 'Failed to switch account');
      }
      
    } catch (error) {
      console.error('Error switching account:', error);
      setError(`Failed to switch account: ${error.response?.data?.error || error.message}`);
    } finally {
      setSwitching(false);
    }
  };

  if (loading) {
    return (
      <Stack direction="column" sx={{ p: 2, height: '200px' }}>
        <Typography variant="body2" mx={2} mt={1}>
          Loading accounts...
        </Typography>
      </Stack>
    );
  }

  if (error) {
    return (
      <Stack direction="column" sx={{ p: 2, height: '200px' }}>
        <Typography variant="body2" mx={2} mt={1} color="error">
          {error}
        </Typography>
        <Divider />
        <AccountPopoverFooter>
          <SignOutButton />
        </AccountPopoverFooter>
      </Stack>
    );
  }

  return (
    <Stack direction="column" sx={{ width: '100%', height: '100%' }}>
      <Typography 
        variant="body2" 
        sx={{ 
          px: 2, 
          pt: 1, 
          pb: 1,
          flexShrink: 0,
        }}
      >
        Accounts ({accounts.length})
        {switching && (
          <Typography variant="caption" color="primary" sx={{ display: 'block' }}>
            Switching account...
          </Typography>
        )}
      </Typography>
      
      <Divider sx={{ flexShrink: 0 }} />
      
      <Box 
        sx={{ 
          flex: 1, 
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        <MenuList 
          sx={{ 
            height: '100%',
            overflowY: 'scroll',
            overflowX: 'hidden',
            py: 0,
            '&::-webkit-scrollbar': {
              width: '8px',
              display: 'block',
            },
            '&::-webkit-scrollbar-track': {
              background: (theme) => theme.palette.grey[200],
              borderRadius: '4px',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: (theme) => theme.palette.grey[400],
              borderRadius: '4px',
              '&:hover': {
                backgroundColor: (theme) => theme.palette.grey[600],
              },
            },
          }}
        >
          {accounts.length === 0 ? (
            <MenuItem disabled>
              <ListItemText 
                primary="No accounts available" 
                primaryTypographyProps={{ variant: 'body2' }}
              />
            </MenuItem>
          ) : (
            accounts.map((account) => (
              <MenuItem
                key={account.id}
                onClick={() => handleAccountClick(account)}
                disabled={switching}
                sx={{
                  py: 1.5,
                  px: 2,
                  minHeight: '64px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  '&:hover': {
                    backgroundColor: (theme) => theme.palette.action.hover,
                  },
                  '&.Mui-disabled': {
                    opacity: 0.5,
                    pointerEvents: 'none',
                  },
                }}
              >
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    fontSize: '0.9rem',
                    bgcolor: account.color,
                    flexShrink: 0,
                  }}
                  src={account.image ?? ''}
                  alt={account.name ?? ''}
                >
                  {account.name[0]}
                </Avatar>
                <Stack sx={{ minWidth: 0, flex: 1 }}>
                  <Typography 
                    variant="body2" 
                    noWrap
                    sx={{ 
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      fontWeight: 500,
                    }}
                  >
                    {account.name}
                  </Typography>
                  <Typography 
                    variant="caption" 
                    noWrap
                    color="text.secondary"
                    sx={{ 
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {account.email}
                  </Typography>
                </Stack>
              </MenuItem>
            ))
          )}
        </MenuList>
      </Box>
      
      <Divider sx={{ flexShrink: 0 }} />
      <AccountPopoverFooter sx={{ py: 1, flexShrink: 0 }}>
        <SignOutButton />
      </AccountPopoverFooter>
    </Stack>
  );
}

const createPreviewComponent = (mini) => {
  return function PreviewComponent(props) {
    return <AccountSidebarPreview {...props} mini={mini} />;
  };
};

function SidebarFooterAccount({ mini }) {
  const PreviewComponent = React.useMemo(() => createPreviewComponent(mini), [mini]);
  return (
    <Account
      slots={{
        preview: PreviewComponent,
        popoverContent: SidebarFooterAccountPopover,
      }}
      slotProps={{
        popover: {
          transformOrigin: { horizontal: 'left', vertical: 'bottom' },
          anchorOrigin: { horizontal: 'right', vertical: 'bottom' },
          slotProps: {
            paper: {
              elevation: 0,
              sx: {
                overflow: 'visible',
                filter: (theme) =>
                  `drop-shadow(0px 2px 8px ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.32)'})`,
                mt: 1,
                width: '320px',
                height: '300px', // Fixed height to force scrolling
                position: 'relative',
                zIndex: 1300,
                borderRadius: 1,
                border: (theme) => `1px solid ${theme.palette.divider}`,
                '&::before': {
                  content: '""',
                  display: 'block',
                  position: 'absolute',
                  top: 0,
                  right: 14,
                  width: 10,
                  height: 10,
                  bgcolor: 'background.paper',
                  transform: 'translateY(-50%) rotate(45deg)',
                  zIndex: 0,
                  border: (theme) => `1px solid ${theme.palette.divider}`,
                  borderRight: 0,
                  borderBottom: 0,
                },
              },
            },
          },
        },
      }}
    />
  );
}

SidebarFooterAccount.propTypes = {
  mini: PropTypes.bool.isRequired,
};

async function getSessionFromAPI() {
  try {
    console.log('Fetching user from API...');
    const response = await api.get('/api/user'); 
    const data = response.data;
    
    console.log('API response:', data);
    
    if (data.authenticated && data.user) {
      const session = {
        user: {
          name: `${data.user.firstName} ${data.user.lastName}`,
          email: data.user.email,
          image: data.user.profilePicture || '',
        },
      };
      console.log('Created session from API:', session);
      return session;
    } else {
      console.log('User not authenticated');
      return null;
    }
  } catch (error) {
    console.error('Error fetching user from API:', error);
    console.error('Error details:', error.response?.data);
    console.error('Status code:', error.response?.status);
    console.error('Request URL:', error.config?.url);
    return null;
  }
}

function getSessionFromStorage() {
  // Try localStorage as fallback
  let userInfo = localStorage.getItem('user_info');
  
  console.log('Raw user info from storage:', userInfo);
  
  if (userInfo) {
    try {
      const userData = JSON.parse(userInfo);
      console.log('Parsed user data from storage:', userData);
      
      const session = {
        user: {
          name: `${userData.first_name} ${userData.last_name}`,
          email: userData.email,
          image: userData.profile_picture || '',
        },
      };
      console.log('Created session from storage:', session);
      return session;
    } catch (error) {
      console.error('Error parsing user data from storage:', error);
    }
  }
  
  return null;
}

function DashboardLayoutAccountSidebar(props) {
  const [pathname, setPathname] = React.useState('/'); 
  const [session, setSession] = React.useState(null);
  const [loading, setLoading] = React.useState(true);
  
  const { 
    sessions: chatSessions, 
    loading: sessionsLoading, 
    error: sessionsError, 
    refetch: refetchSessions,
    addNewSession,
    updateSession,
    deleteSession
  } = useChatSessions();

  const handleDeleteSession = React.useCallback(async (sessionId) => {
   
     deleteSession(sessionId);
      
  }, [deleteSession]);

  const NAVIGATION = React.useMemo(() => {
    return createNavigation(chatSessions, sessionsLoading);
  }, [chatSessions, sessionsLoading]);

  // Create a global function to handle new chat creation
  React.useEffect(() => {
    // Make session management functions available globally
    window.chatSessionManager = {
      addNewSession: (newSession) => {
        console.log('Adding new chat session:', newSession);
        addNewSession(newSession);
        
        // Update pathname to the new session immediately
        const sessionPath = `/chat/history/session/${newSession.session_id}`;
        setPathname(sessionPath);
        
        // Update the browser URL without reload
        if (window.location.pathname !== sessionPath) {
          window.history.replaceState(null, '', sessionPath);
        }
        
        // Refetch sessions after a brief delay
        setTimeout(() => {
          refetchSessions();
        }, 100);
      },
      updateSession: (sessionId, updates) => {
        console.log('Updating chat session:', sessionId, updates);
        updateSession(sessionId, updates);
      },
      refetchSessions: () => {
        console.log('Refetching chat sessions');
        refetchSessions();
      },
      deleteSession: handleDeleteSession
    };

    // Cleanup function
    return () => {
      delete window.chatSessionManager;
    };
  }, [addNewSession, updateSession, refetchSessions, handleDeleteSession]);

  // Listen for custom events for new chat sessions
  React.useEffect(() => {
    const handleNewChatSession = (event) => {
      const { session } = event.detail;
      if (session) {
        console.log('Received new chat session event:', session);
        addNewSession(session);
        
        // Update pathname to the new session immediately
        const sessionPath = `/chat/history/session/${session.session_id}`;
        setPathname(sessionPath);
        
        // Update the browser URL without reload
        if (window.location.pathname !== sessionPath) {
          window.history.replaceState(null, '', sessionPath);
        }
        
        // Refetch sessions
        setTimeout(() => {
          refetchSessions();
        }, 100);
      }
    };

    const handleUpdateChatSession = (event) => {
      const { sessionId, updates } = event.detail;
      if (sessionId && updates) {
        updateSession(sessionId, updates);
      }
    };

    window.addEventListener('newChatSession', handleNewChatSession);
    window.addEventListener('updateChatSession', handleUpdateChatSession);

    return () => {
      window.removeEventListener('newChatSession', handleNewChatSession);
      window.removeEventListener('updateChatSession', handleUpdateChatSession);
    };
  }, [addNewSession, updateSession, refetchSessions]);

  // Sync pathname with browser location on mount and popstate
  React.useEffect(() => {
    setPathname(window.location.pathname);
    
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Add effect to sync pathname when chat sessions change
  React.useEffect(() => {
    // If we're on a session path and the sessions have loaded, ensure pathname is correct
    const currentPath = window.location.pathname;
    if (currentPath.includes('/chat/history/session/') && chatSessions.length > 0) {
      setPathname(currentPath);
    }
  }, [chatSessions]);

  const router = React.useMemo(() => {
    return {
      pathname,
      searchParams: new URLSearchParams(),
      navigate: (path) => {
        console.log('Dashboard router navigate to:', path);
        const fullPath = String(path).startsWith('/') ? path : `/${path}`;
        
        // Update pathname immediately
        setPathname(fullPath);
        
        // Use window.location for actual navigation but prevent reload
        if (window.location.pathname !== fullPath) {
          window.history.pushState(null, '', fullPath);
          window.dispatchEvent(new PopStateEvent('popstate'));
        }
      },
    };
  }, [pathname]);

  const authentication = React.useMemo(() => {
    return {
      signOut: async () => {
        try {
          await api.post('/logout');
        } catch (err) {
          console.warn('Logout request failed:', err);
        } finally {
          clearAuthArtifacts();
          setSession(null);
          window.location.replace('/login');
        }
      },
    };
  }, []);

  React.useEffect(() => {
    async function initializeSession() {
      setLoading(true);
      
      let sessionData = await getSessionFromAPI();
      
      if (!sessionData) {
        sessionData = getSessionFromStorage();
      }
      
      if (!sessionData) {
        sessionData = {
          user: {
            name: 'Admin',
            email: 'admin@gmail.com',
            image: '',
          },
        };
        
      }
      
      setSession(sessionData);
      setLoading(false);
    }

    initializeSession();
  }, []);

  console.log('Current session:', session);
  console.log('Chat sessions:', chatSessions);
  
  if (loading) {
    return <div>Loading...</div>; 
  }
  
  function clearAuthArtifacts() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user_info'); 

    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('user_info');

    document.cookie.split(';').forEach((c) => {
      const eqPos = c.indexOf('=');
      const name = eqPos > -1 ? c.substring(0, eqPos).trim() : c.trim();
      if (name) {
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;`;
      }
    });
  }

  const BRANDING = {
    title: 'AI Publisher',
    logo: <LinkedIn fontSize="large" color="primary" />,
  };

  return (
      <ReactRouterAppProvider
        navigation={NAVIGATION}
        theme={demoTheme}
        authentication={authentication}
        session={session}
        branding={BRANDING}
        router={router} // <-- Add this line
      >
        <DashboardLayout
          slots={{
            toolbarActions: CustomToolbarActions,
            sidebarFooter: SidebarFooterAccount,
          }}
        >
          <SessionDeleteMenu />
          <Outlet />
        </DashboardLayout>
      </ReactRouterAppProvider>
  );
}

DashboardLayoutAccountSidebar.propTypes = {
  
  window: PropTypes.func,
};

export default DashboardLayoutAccountSidebar;