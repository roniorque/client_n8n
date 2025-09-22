import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Box,
  Container,
  Paper,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Button,
  Divider,
  Alert,
} from '@mui/material';

const initialValues = {
  personality: '',
  role: '',
  leadership: '',
  work_ethic: '',
  tone: '',
  writing_style: '',
  writing_goals: '',
  writing_formatting: '',
  sentence_paragraph_structure: '',
  language: 'English',
  audience: '',
  avoid: '',
};

const TONE_OPTIONS = ['Professional', 'Conversational', 'Inspirational', 'Authoritative', 'Friendly'];
const LANGUAGE_OPTIONS = ['English', 'Spanish', 'French', 'German', 'Portuguese'];

export default function Settings() {
  const [values, setValues] = useState(initialValues);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Settings | Portal';
  }, []);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get('/api/settings'); 
        if (response.data) {
          setValues(prevValues => ({
            ...prevValues,
            ...response.data
          }));
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        setError('Failed to load settings');
      }
    };
    fetchSettings();
  }, []); 

  const handleChange = useCallback((field) => {
    return (e) => {
      const value = e.target.value;
      setValues((prev) => {
        if (prev[field] === value) return prev; 
        return { ...prev, [field]: value };
      });
      setSaved(false);
    };
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const response = await api.post('/settings', values);
      setSaved(true);
      if (response.data && response.data.success) {
        setTimeout(() => {
          navigate('/chat/main');
        }, 0); 
      }
    } catch (err) {
      setError('Save failed');
    } finally {
      setSaving(false);
    }
  }, [values]);

  const handleReset = useCallback(() => {
    setValues(initialValues);
    setSaved(false);
  }, []);

  const profileSection = useMemo(() => (
    <Box>
      <Typography variant="h6">Profile Context</Typography>
      <Divider sx={{ mt: 1 }} />
      <Grid container spacing={2} mt={0.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Personality"
            value={values.personality}
            onChange={handleChange('personality')}
            multiline
            fullWidth
            placeholder="e.g. Empathetic, analytical"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Role"
            value={values.role}
            onChange={handleChange('role')}
            multiline
            fullWidth
            placeholder="e.g. Marketing Strategist"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Leadership Style"
            value={values.leadership}
            onChange={handleChange('leadership')}
            multiline
            fullWidth
            placeholder="e.g. Servant leadership"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Work Ethic"
            value={values.work_ethic}
            onChange={handleChange('work_ethic')}
            multiline
            fullWidth
            placeholder="e.g. Detail-oriented, proactive"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <FormControl fullWidth>
            <InputLabel id="tone-label">Tone</InputLabel>
            <Select
              labelId="tone-label"
              label="Tone"
              value={values.tone}
              onChange={handleChange('tone')}
              multiline

            >
              {TONE_OPTIONS.map((t) => (
                <MenuItem key={t} value={t}>{t}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Writing Style"
            value={values.writing_style}
            onChange={handleChange('writing_style')}
            multiline
            fullWidth
            placeholder="e.g. Story-driven, concise"
          />
        </Grid>
      </Grid>
    </Box>
  ), [values, handleChange]);

  const objectivesSection = useMemo(() => (
    <Box>
      <Typography variant="h6">Writing Objectives</Typography>
      <Divider sx={{ mt: 1 }} />
      <Grid container spacing={2} mt={0.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Writing Goals"
            value={values.writing_goals}
            onChange={handleChange('writing_goals')}
            fullWidth
            multiline
            minRows={3}
            placeholder="e.g. Grow audience, drive engagement, build authority"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Audience"
            value={values.audience}
            onChange={handleChange('audience')}
            fullWidth
            multiline
            minRows={3}
            placeholder="e.g. Startup founders, B2B marketers"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Formatting Preferences"
            value={values.writing_formatting}
            onChange={handleChange('writing_formatting')}
            fullWidth
            multiline
            minRows={3}
            placeholder="e.g. Short paragraphs, bullet lists, bold key phrases"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Sentence & Paragraph Structure"
            value={values.sentence_paragraph_structure}
            onChange={handleChange('sentence_paragraph_structure')}
            fullWidth
            multiline
            minRows={3}
            placeholder="e.g. Hook first, 1–2 sentence paragraphs, varied sentence length"
          />
        </Grid>
      </Grid>
    </Box>
  ), [values, handleChange]);

  const constraintsSection = useMemo(() => (
    <Box>
      <Typography variant="h6">Language & Constraints</Typography>
      <Divider sx={{ mt: 1 }} />
      <Grid container spacing={2} mt={0.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <FormControl fullWidth>
            <InputLabel id="language-label">Language</InputLabel>
            <Select
              labelId="language-label"
              label="Language"
              value={values.language}
              onChange={handleChange('language')}
            >
              {LANGUAGE_OPTIONS.map((lang) => (
                <MenuItem key={lang} value={lang}>{lang}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            label="Avoid (Words / Topics / Styles)"
            value={values.avoid}
            onChange={handleChange('avoid')}
            fullWidth
            multiline
            minRows={3}
            placeholder="e.g. Overused buzzwords, clichés, jargon"
          />
        </Grid>
      </Grid>
    </Box>
  ), [values, handleChange]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Stack spacing={3}>
        <Typography variant="h4" fontWeight={600}>
          Settings
        </Typography>

        {saved && <Alert severity="success">Settings saved</Alert>}
        {error && <Alert severity="error">{error}</Alert>}

        <Paper component="form" onSubmit={handleSubmit} elevation={3} sx={{ p: 4 }}>
          <Stack spacing={4}>
            {profileSection}
            {objectivesSection}
            {constraintsSection}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="flex-end">
              <Button onClick={handleReset} disabled={saving} variant="outlined">
                Reset
              </Button>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? 'Saving...' : 'Save Settings'}
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}