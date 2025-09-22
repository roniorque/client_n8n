import React, { useState, useEffect, useRef } from 'react';
import FormControlLabel from '@mui/material/FormControlLabel';
import Checkbox from '@mui/material/Checkbox';
import { Alert, Box } from '@mui/material';
import Button from '@mui/material/Button';
import { SignInPage } from '@toolpad/core/SignInPage';
import { useTheme } from '@mui/material/styles';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api.js';

const providers = [
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'credentials', name: 'Email and Password' },
];

function RememberMeCheckbox() {
  const theme = useTheme();
  return (
    <FormControlLabel
      label="Remember me"
      control={
        <Checkbox
          name="remember"
          value="true"
          color="primary"
          sx={{ padding: 0.5, '& .MuiSvgIcon-root': { fontSize: 20 } }}
        />
      }
      slotProps={{
        typography: {
          color: 'textSecondary',
          fontSize: theme.typography.pxToRem(14),
        },
      }}
    />
  );
}

export default function SlotPropsSignIn() {
  const theme = useTheme(); 
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const processedRef = useRef(false);
  const [alertMsg, setAlertMsg] = useState(null);
  const [alertType, setAlertType] = useState('success');

  useEffect(() => {
    if (processedRef.current) return;
    const status = searchParams.get('login');
    const err = searchParams.get('error');
    if (status === 'success') {
      setAlertMsg('LinkedIn account linked successfully!');
      setAlertType('success');
      processedRef.current = true;
      requestAnimationFrame(() => setSearchParams({}, { replace: true }));
    } else if (err) {
      setAlertMsg(`LinkedIn linking failed: ${err}`);
      setAlertType('error');
      processedRef.current = true;
      requestAnimationFrame(() => setSearchParams({}, { replace: true }));
    }
  }, [searchParams, setSearchParams]);

  return (
    <Box sx={{ maxWidth: 480, mx: 'auto', mt: 2 }}>
      <SignInPage
        providers={providers}
        signIn={async (provider, formData) => {
          if (provider.id === 'credentials') {
            if (alertMsg) {
              setAlertMsg(null);
              setAlertType('success');
            }
            const data = new FormData();
            data.append('email', formData.get('email'));
            data.append('password', formData.get('password'));
            return api.post('/login', data)
              .then(res => {
                localStorage.setItem('authToken', res.data.token);
                navigate('/chat');
              })
              .catch(err => {
                return { error: err.response?.data?.detail || 'Login failed' };
              });
          }
          
          if (provider.id === 'linkedin') {
            window.location.href = import.meta.env.VITE_LINKEDIN_LINKEDIN_AUTH_URL;
            return new Promise(() => {});
          }
          return undefined;
        }}
        slots={{
          rememberMe: RememberMeCheckbox,
          oAuthButton: (slotProps) => {
            return (
              <Button
                fullWidth
                variant="contained"
                disabled={slotProps.disabled}
                onClick={slotProps.onClick}
                sx={slotProps.sx}
              >
                {slotProps.children || `Sign in with ${slotProps.provider?.name || ''}`}
              </Button>
            );
          },
          submitButton: (slotProps) => (
            <>
              {alertMsg && (
                <Alert
                  severity={alertType}
                  variant="outlined"
                  sx={{ mb: 1 }}
                >
                  {alertMsg}
                </Alert>
              )}
              <Button
                type="submit"
                fullWidth
                variant="outlined"
                disabled={slotProps.disabled}
                onClick={slotProps.onClick}
                sx={slotProps.sx}
              >
                {slotProps.children || 'Sign in'}
              </Button>
            </>
          ),
        }}
        slotProps={{
          form: { noValidate: true },
          emailField: { variant: 'standard', autoFocus: false },
          passwordField: { variant: 'standard' },
          oAuthButton: { variant: 'contained' },
          rememberMe: {
            control: (
              <Checkbox
                name="tandc"
                value="true"
                color="primary"
                sx={{ py: 1, px: 0.5, '& .MuiSvgIcon-root': { fontSize: 20 } }}
              />
            ),
            color: 'textSecondary',
            label: '',
          },
        }}
      />
    </Box>
  );
}