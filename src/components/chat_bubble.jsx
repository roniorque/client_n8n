import * as React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow, prism } from 'react-syntax-highlighter/dist/esm/styles/prism';
import remarkGfm from 'remark-gfm';
import NewsDisplay from './news_display';

const senderStyles = {
  user: {
    bg: '#1976D2',
    color: '#F1F0F0',
    align: 'flex-end',
  },
  ai: {
    bg: '#F1F0F0',
    color: '#111',
    align: 'flex-start',
  },
  system: {
    bg: '#FFEFD5',
    color: '#663300',
    align: 'center',
  },
};

export default function ChatBubble({ sender, text, onAnalyzeNews, onAnalyzeArticle }) {
  const style = senderStyles[sender] || senderStyles.ai;
  const isUser = sender === 'user';
  const isAi = sender === 'ai';
  
  // Check if it's a news message - also handle JSON format
  let isNewsMessage = false;
  let parsedData = null;
  
  try {
    // Try to parse as JSON first (new structured format)
    parsedData = JSON.parse(text);
    isNewsMessage = parsedData?.type === 'news_results';
  } catch {
    // Fall back to string checking (old format)
    isNewsMessage = text.includes("Latest news for '") && text.includes("📰");
  }

  // Custom markdown components
  const markdownComponents = {
    // Code blocks with syntax highlighting
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const language = match ? match[1] : '';
      
      return !inline && match ? (
        <SyntaxHighlighter
          style={isUser ? tomorrow : prism}
          language={language}
          PreTag="div"
          customStyle={{
            borderRadius: '8px',
            fontSize: '0.85rem',
            margin: '12px 0',
            backgroundColor: isUser ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
          }}
          {...props}
        >
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      ) : (
        <code
          style={{
            backgroundColor: isUser ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.1)',
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '0.85rem',
            fontFamily: 'Monaco, Consolas, "Courier New", monospace',
            color: 'inherit'
          }}
          {...props}
        >
          {children}
        </code>
      );
    },
    
    // Headings
    h1: ({ children }) => (
      <Typography 
        variant="h5" 
        component="h1" 
        sx={{ 
          fontWeight: 'bold', 
          mt: 2, 
          mb: 1, 
          color: 'inherit',
          fontSize: '1.4rem'
        }}
      >
        {children}
      </Typography>
    ),
    h2: ({ children }) => (
      <Typography 
        variant="h6" 
        component="h2" 
        sx={{ 
          fontWeight: 'bold', 
          mt: 1.5, 
          mb: 0.8, 
          color: 'inherit',
          fontSize: '1.2rem'
        }}
      >
        {children}
      </Typography>
    ),
    h3: ({ children }) => (
      <Typography 
        variant="subtitle1" 
        component="h3" 
        sx={{ 
          fontWeight: 'bold', 
          mt: 1.2, 
          mb: 0.6, 
          color: 'inherit',
          fontSize: '1.1rem'
        }}
      >
        {children}
      </Typography>
    ),
    
    // Paragraphs
    p: ({ children }) => (
      <Typography 
        variant="body2" 
        component="p" 
        sx={{ 
          mb: 1, 
          lineHeight: 1.6, 
          color: 'inherit',
          '&:last-child': { mb: 0 }
        }}
      >
        {children}
      </Typography>
    ),
    
    // Lists
    ul: ({ children }) => (
      <Box component="ul" sx={{ 
        pl: 2, 
        mb: 1, 
        '&:last-child': { mb: 0 }
      }}>
        {children}
      </Box>
    ),
    ol: ({ children }) => (
      <Box component="ol" sx={{ 
        pl: 2, 
        mb: 1, 
        '&:last-child': { mb: 0 }
      }}>
        {children}
      </Box>
    ),
    li: ({ children }) => (
      <Typography 
        component="li" 
        variant="body2" 
        sx={{ 
          mb: 0.3, 
          lineHeight: 1.5, 
          color: 'inherit' 
        }}
      >
        {children}
      </Typography>
    ),
    
    // Blockquotes
    blockquote: ({ children }) => (
      <Box
        component="blockquote"
        sx={{
          borderLeft: `4px solid ${isUser ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}`,
          pl: 2,
          py: 0.5,
          my: 1,
          fontStyle: 'italic',
          backgroundColor: isUser ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
          borderRadius: '0 4px 4px 0'
        }}
      >
        {children}
      </Box>
    ),
    
    // Tables
    table: ({ children }) => (
      <Box
        component="table"
        sx={{
          width: '100%',
          borderCollapse: 'collapse',
          my: 1,
          fontSize: '0.85rem'
        }}
      >
        {children}
      </Box>
    ),
    th: ({ children }) => (
      <Box
        component="th"
        sx={{
          border: `1px solid ${isUser ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}`,
          p: 0.8,
          backgroundColor: isUser ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
          fontWeight: 'bold',
          textAlign: 'left'
        }}
      >
        {children}
      </Box>
    ),
    td: ({ children }) => (
      <Box
        component="td"
        sx={{
          border: `1px solid ${isUser ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.2)'}`,
          p: 0.8
        }}
      >
        {children}
      </Box>
    ),
    
    // Links
    a: ({ children, href }) => (
      <Box
        component="a"
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        sx={{
          color: isUser ? 'rgba(255,255,255,0.9)' : '#1976d2',
          textDecoration: 'underline',
          '&:hover': {
            textDecoration: 'none'
          }
        }}
      >
        {children}
      </Box>
    ),
    
    // Strong/Bold
    strong: ({ children }) => (
      <Box component="strong" sx={{ fontWeight: 'bold' }}>
        {children}
      </Box>
    ),
    
    // Emphasis/Italic
    em: ({ children }) => (
      <Box component="em" sx={{ fontStyle: 'italic' }}>
        {children}
      </Box>
    )
  };

  return (
    <Box
      sx={{
        maxWidth: '70%',
        alignSelf: style.align,
        backgroundColor: style.bg,
        color: style.color,
        borderRadius: 2,
        px: 2,
        py: 1,
        fontSize: '0.95rem',
        wordBreak: 'break-word',
      }}
      role={sender === 'system' ? 'status' : 'note'}
      aria-label={`${sender} message`}
    >
      {isNewsMessage ? (
        <NewsDisplay 
          data={parsedData || text} 
          onAnalyze={onAnalyzeNews}
          onArticle={onAnalyzeArticle}
        />
      ) : (
        // Use ReactMarkdown for AI messages, plain Typography for user messages
        isAi ? (
          <ReactMarkdown
            components={markdownComponents}
            remarkPlugins={[remarkGfm]}
            skipHtml={true}
          >
            {text}
          </ReactMarkdown>
        ) : (
          <Typography
            variant="body2"
            component="div"
            sx={{ 
              m: 0, 
              fontFamily: 'system-ui, sans-serif',
              whiteSpace: 'pre-wrap'
            }}
          >
            {text}
          </Typography>
        )
      )}
    </Box>
  );
}