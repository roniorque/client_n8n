import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import React, { useState } from 'react';
import Button from '@mui/material/Button';
import SendIcon from '@mui/icons-material/Send';
import Stack from '@mui/material/Stack';

export default function MultilineTextFields({ onSend, disabled = false }) {
  const [inputValue, setInputValue] = useState('');

  const sendMessage = () => {
    if (!inputValue.trim() || disabled) return;
    onSend(inputValue); 
    setInputValue('');
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !disabled) {
      event.preventDefault(); 
      sendMessage();
    }
  };

  return (
    <>
    <Box
      component="form"
      noValidate
      autoComplete="off"
      sx={{ flexGrow: 1,
          paddingRight: '10px'
      }}
    >
      <div >
        <TextField
          id="chat-text-input"
          label="Type your message"
          multiline
          maxRows={8}
          fullWidth={true}
          value={inputValue}
          onChange={(event) => setInputValue(event.target.value)}
          onKeyDown={(event) => handleKeyDown(event)}
          disabled={disabled}
        />
      </div>
      
    </Box>
      <Stack direction="row" spacing={2}
      sx={{
        padding: '8px 15px'
      }}
    >
      <Button
        variant="contained"
        sx={{
          backgroundColor: '#1976D2',
          textTransform: 'none',
          color: '#F1F0F0',
          '&:hover': { backgroundColor: '#1976D2' , color: '#F1F0F0'},
        }}
        endIcon={<SendIcon />}
        onClick={() => sendMessage()}
        disabled={disabled}
      >
        Send
      </Button>
    </Stack>
    </>
  );
}

