import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import ChatInput from '../components/chat_input';
import api from '../services/api';
import ChatBubble from '../components/chat_bubble';
import { Box, Typography, CircularProgress, Alert } from '@mui/material';

const TypingIndicator = () => {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      padding: '12px 16px',
      backgroundColor: '#f5f5f5',
      borderRadius: '18px',
      maxWidth: '80px',
      marginLeft: '10px',
      marginBottom: '8px'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '4px'
      }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              width: '8px',
              height: '8px',
              backgroundColor: '#999',
              borderRadius: '50%',
              animation: `typing 1.4s infinite ease-in-out`,
              animationDelay: `${i * 0.2}s`,
              animationFillMode: 'both'
            }}
          />
        ))}
      </div>
      <style jsx>{`
        @keyframes typing {
          0%, 60%, 100% {
            transform: translateY(0);
            opacity: 0.4;
          }
          30% {
            transform: translateY(-10px);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};

const ChatComponent = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false); 
  const [error, setError] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [isNewSession, setIsNewSession] = useState(false);
  const messagesEndRef = useRef(null);
  const location = useLocation();
  const params = useParams(); 
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]); 

  const handleAnalyzeNews = async (newsData) => {
    const analysisPrompt = `Stricly follow these instructions. Using your browsing tool, analyze this news article. Please offer structured details (Bullet-point segment: 5W1H + key quotes, data points, sentiment. Cite Key Quotes using APA citation style) and a deep dive into the content found in this URL: ${newsData.url}. Cite your sources using APA citation style.  Do not make false claims.`;
    
    setIsTyping(true); 
    
    try {
      const requestBody = { 
        message: analysisPrompt,
        isAnalysisRequest: true  
      };
      
      if (sessionId) {
        requestBody.session_id = sessionId;
      }

      const response = await api.post("/api/langgraph_chat", requestBody);

      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: response.data.response }
      ]);

    } catch (error) {
        console.error('Error analyzing news:', error);
        setMessages((prev) => [
          ...prev,
          { sender: 'system', text: "⚠️ Could not analyze the news article." }
        ]);
      } finally {
        setIsTyping(false); 
      }
  };

  const handleArticle = async (newsData) => {
    const analysisPrompt = `Stricly follow these instructions. Using your browsing tool, find only relevant related news article from your trusted news sources like this news article: ${newsData.title}. This is the description: ${newsData.description}. Offer only 5 relevant related news articles and its structured details (Bullet-point segment: key quotes, data points, sentiment, source). Cite your sources using APA citation style.. Do not make false claims.`;
    
    setIsTyping(true); 
    
    try {
      const requestBody = { 
        message: analysisPrompt,
        isAnalysisRequest: true  
      };
      
      if (sessionId) {
        requestBody.session_id = sessionId;
      }

      const response = await api.post("/api/langgraph_chat", requestBody);

      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: response.data.response }
      ]);

    } catch (error) {
        console.error('Error analyzing news:', error);
        setMessages((prev) => [
          ...prev,
          { sender: 'system', text: "⚠️ Could not analyze the news article." }
        ]);
      } finally {
        setIsTyping(false); 
      }
  };
  useEffect(() => {
    const loadSessionMessages = async () => {
      let currentSessionId = params.sessionId;
      
      if (!currentSessionId) {
        const pathSegments = location.pathname.split('/');
        const sessionIndex = pathSegments.findIndex(segment => segment === 'session');
        
        if (sessionIndex !== -1 && pathSegments[sessionIndex + 1]) {
          currentSessionId = pathSegments[sessionIndex + 1];
        }
      }
      
      if (currentSessionId && currentSessionId !== sessionId) {
        if (sessionId === currentSessionId) {
          return;
        }
        
        setLoading(true);
        setError(null);
        setIsNewSession(false);
        
        try {
          console.log('Loading session:', currentSessionId);
          const response = await api.get(`/chat/session/${currentSessionId}/messages`);
          
          console.log('Raw server response:', response.data);
          console.log('Messages from server:', response.data.messages);

          if (response.data.success) {
            if (response.data.messages && response.data.messages.length > 0) {
              const transformedMessages = response.data.messages.map((msg) => {
                const messageText = msg.content || msg.text || msg.message || '';
                const messageRole = msg.role || msg.type || msg.sender || '';
                
                let sender;
                if (messageRole === 'user' || messageRole === 'human') {
                  sender = 'user';
                } else if (messageRole === 'assistant' || messageRole === 'ai' || messageRole === 'bot') {
                  sender = 'ai';
                } else if (messageRole === 'system') {
                  sender = 'system';
                } else {
                  sender = 'ai';
                }
                
                return {
                  sender: sender,
                  text: String(messageText)
                };
              });
              
              console.log('Transformed messages:', transformedMessages);
              setMessages(transformedMessages);
            } else {
              console.log('New session detected, no messages to load');
              setMessages([]);
            }
            
            setSessionId(currentSessionId);
            console.log('Session loaded:', currentSessionId, 'Messages:', response.data.messages?.length || 0);
          } else {
            setError(response.data.error || 'Failed to load session messages');
          }
        } catch (error) {
          console.error('Error loading session messages:', error);
          
          if (error.response?.status === 404) {
            console.log('Session not found, treating as new session');
            setMessages([]);
            setSessionId(currentSessionId);
          } else {
            setError('Failed to load session messages');
          }
        } finally {
          setLoading(false);
        }
      } else if (location.pathname.includes('/chat/main')) {
        setMessages([]);
        setSessionId(null);
        setError(null);
        setLoading(false);
        setIsNewSession(true);
      }
    };

    loadSessionMessages();
  }, [location.pathname, params.sessionId]); 

  const createNewSession = async (firstMessage) => {
    try {
      console.log('Creating new session with message:', firstMessage);
      const response = await api.post('/chat/new', {
        session_name: firstMessage ? firstMessage.substring(0, 50) + '...' : `Chat ${new Date().toLocaleString()}`
      });
      
      console.log('Create session response:', response.data);
      
      if (response.data.success) {
        const newSessionId = response.data.session_id;
        const newSession = {
          session_id: newSessionId,
          title: firstMessage ? firstMessage.substring(0, 50) + '...' : `Chat ${new Date().toLocaleString()}`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        
        setSessionId(newSessionId);
        setIsNewSession(false);
        console.log('New session created:', newSessionId);
        
        const newPath = `/chat/history/session/${newSessionId}`;
        window.history.replaceState(null, '', newPath);
        
        if (window.chatSessionManager) {
          console.log('Adding session via chatSessionManager');
          window.chatSessionManager.addNewSession(newSession);
        }
        
        window.dispatchEvent(new CustomEvent('newChatSession', {
          detail: { session: newSession }
        }));
        
        return newSessionId;
      } else {
        throw new Error(response.data.error || 'Failed to create new session');
      }
    } catch (error) {
      console.error('Error creating new session:', error);
      setError('Failed to create new chat session');
      return null;
    }
  };

  const updateSessionTitle = (sessionId, newTitle) => {
    if (window.chatSessionManager) {
      window.chatSessionManager.updateSession(sessionId, { title: newTitle });
    }
    
    window.dispatchEvent(new CustomEvent('updateChatSession', {
      detail: { 
        sessionId: sessionId, 
        updates: { title: newTitle } 
      }
    }));
  };

  const handleSendMessage = async (text) => {
    if (!text.trim()) return;

    setMessages((prev) => [...prev, { sender: 'user', text }]);
    setIsTyping(true); 

    try {
      let currentSessionId = sessionId;
      
      if (isNewSession && !currentSessionId) {
        currentSessionId = await createNewSession(text);
        if (!currentSessionId) {
          setIsTyping(false); 
          return; 
        }
      }

      const requestBody = { message: text };
      
      if (currentSessionId) {
        requestBody.session_id = currentSessionId;
      }

      const response = await api.post("/api/langgraph_chat", requestBody);

      setMessages((prev) => [
        ...prev,
        { sender: 'ai', text: response.data.response }
      ]);

      if (currentSessionId && messages.length === 1) {
        const newTitle = text.substring(0, 50) + (text.length > 50 ? '...' : '');
        updateSessionTitle(currentSessionId, newTitle);
      }

    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { sender: 'system', text: "⚠️ Could not connect to the AI server." }
      ]);
    } finally {
      setIsTyping(false); 
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="400px">
        <CircularProgress />
        <Typography variant="body1" sx={{ ml: 2 }}>
          Loading chat session...
        </Typography>
      </Box>
    );
  }

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      height: '100%',
      border: '1px solid #ccc',
      margin: 0,
      padding: 0
    }}>
      {error && (
        <Alert severity="error" sx={{ m: 1 }}>
          {error}
        </Alert>
      )}
      
      <div style={{ 
        flexGrow: 1, 
        overflowY: 'auto', 
        padding: '10px',
        minHeight: 0
      }}>
        {messages.length === 0 && !loading && (
          <Box display="flex" justifyContent="center" alignItems="center" height="100%">
            <Typography variant="body1" color="text.secondary">
              {sessionId ? 'Start chatting in this session' : 'Start a new conversation'}
            </Typography>
          </Box>
        )}
        
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              justifyContent:
                msg.sender === 'user'
                  ? 'flex-end'
                  : msg.sender === 'system'
                  ? 'center'
                  : 'flex-start',
              padding: '4px 0'
            }}
          >
            <ChatBubble 
              sender={msg.sender} 
              text={msg.text} 
              onAnalyzeNews={handleAnalyzeNews}
              onAnalyzeArticle={handleArticle}
            />

            
          </div>
        ))}
        
        {/* Show typing indicator when AI is responding */}
        {isTyping && (
          <div style={{
            display: 'flex',
            justifyContent: 'flex-start',
            padding: '4px 0'
          }}>
            <TypingIndicator />
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      <div style={{ 
        padding: '10px', 
        borderTop: '1px solid #eee', 
        display: 'flex',
        flexShrink: 0,
        margin: 0
      }}>
        <ChatInput onSend={handleSendMessage}/>
      </div>
    </div>
  );
};

export default ChatComponent;