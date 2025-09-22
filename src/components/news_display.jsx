import React from 'react';
import { Box, Typography, Button, Card, CardContent, CardMedia, useTheme, useMediaQuery } from '@mui/material';

const NewsDisplay = ({ data, onAnalyze, onArticle }) => {
  const theme = useTheme();
  const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
  
  // Multiple ways to detect dark mode - same as Settings component
  const isDarkMode = theme.palette.mode === 'dark' || 
                     (theme.palette.mode === 'auto' && prefersDarkMode) ||
                     theme.palette.background.default === '#121212' ||
                     theme.palette.background.paper === '#1e1e1e' ||
                     prefersDarkMode;

  // Parse the news data from the formatted string
  const parseNewsData = (content) => {
    try {
      // If it's already an object with structured data, return it
      if (typeof content === 'object' && content.articles) {
        return content;
      }
      
      // Parse the formatted string to extract news data
      const lines = content.split('\n');
      const articles = [];
      let currentArticle = null;
      let query = '';
      
      // Extract query from first line
      const queryMatch = lines[0].match(/Latest news for '(.+)':/);
      if (queryMatch) {
        query = queryMatch[1];
      }
      
      for (const line of lines) {
        const trimmedLine = line.trim();
        
        // Check if this is a new article (starts with number)
        const articleMatch = trimmedLine.match(/^(\d+)\.\s*📰\s*\*\*<a href="([^"]+)"[^>]*>([^<]+)<\/a>\*\*/);
        if (articleMatch) {
          // Save previous article if exists
          if (currentArticle) {
            articles.push(currentArticle);
          }
          
          // Start new article
          currentArticle = {
            id: parseInt(articleMatch[1]),
            title: articleMatch[3],
            url: articleMatch[2],
            source: '',
            published: '',
            description: '',
            image: ''
          };
        } else if (currentArticle) {
          // Parse article details
          if (trimmedLine.startsWith('Source:')) {
            currentArticle.source = trimmedLine.replace('Source:', '').trim();
          } else if (trimmedLine.startsWith('Date:')) {
            currentArticle.published = trimmedLine.replace('Date:', '').trim();
          } else if (trimmedLine.startsWith('Summary:')) {
            currentArticle.description = trimmedLine.replace('Summary:', '').trim();
          } else if (trimmedLine.includes('![image]')) {
            const imageMatch = trimmedLine.match(/!\[image\]\(([^)]+)\)/);
            if (imageMatch) {
              currentArticle.image = imageMatch[1];
            }
          }
        }
      }
      
      // Add last article
      if (currentArticle) {
        articles.push(currentArticle);
      }
      
      return {
        type: 'news_results',
        query: query,
        articles: articles
      };
    } catch (error) {
      console.error('Error parsing news data:', error);
      return null;
    }
  };

  const newsData = parseNewsData(data);
  
  if (!newsData || !newsData.articles || newsData.articles.length === 0) {
    return null; // Return null so the parent can render as regular text
  }

  const handleAnalyze = (article) => {
    if (onAnalyze) {
      onAnalyze({
        title: article.title,
        url: article.url,
        description: article.description
      });
    }
  };

  const handleArticle = (article) => {
    if (onAnalyze) {
      onArticle({
        title: article.title,
        url: article.url,
        description: article.description
      });
    }
  };

  return (
    <Box sx={{ mt: 2, mb: 2 }}>
      {newsData.query && (
        <Typography 
          variant="h6" 
          gutterBottom 
          sx={{ 
            color: isDarkMode ? '#90caf9' : '#1976d2',
            fontWeight: 'bold',
            textShadow: isDarkMode ? '0 1px 2px rgba(0,0,0,0.8)' : 'none',
          }}
        >
          📰 Latest news for '{newsData.query}':
        </Typography>
      )}
      
      {newsData.articles.map((article) => (
        <Card 
          key={article.id} 
          sx={{
            mb: 2,
            boxShadow: isDarkMode ? 4 : 2,
            backgroundColor: isDarkMode ? '#1e1e1e' : '#ffffff',
            border: isDarkMode ? '1px solid #424242' : 'none',
            '&:hover': {
              boxShadow: isDarkMode ? 6 : 3,
              backgroundColor: isDarkMode ? '#252525' : '#fafafa',
              transform: 'translateY(-2px)',
              transition: 'all 0.3s ease',
            },
          }}
        >
          <CardContent>
            <Typography variant="h6" component="h3" gutterBottom>
              <a 
                href={article.url} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ 
                  color: isDarkMode ? '#90caf9' : '#1e40af',
                  textDecoration: 'none',
                  transition: 'color 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.target.style.color = isDarkMode ? '#64b5f6' : '#1e3a8a';
                  e.target.style.textDecoration = 'underline';
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = isDarkMode ? '#90caf9' : '#1e40af';
                  e.target.style.textDecoration = 'none';
                }}
              >
                📰 {article.title}
              </a>
            </Typography>
            
            <Typography 
              variant="body2" 
              gutterBottom
              sx={{
                color: isDarkMode ? '#bdbdbd' : 'rgba(0, 0, 0, 0.6)',
              }}
            >
              <strong>Source:</strong> {article.source} | <strong>Date:</strong> {article.published}
            </Typography>
            
            <Typography 
              variant="body2" 
              paragraph
              sx={{
                color: isDarkMode ? '#e0e0e0' : 'rgba(0, 0, 0, 0.87)',
              }}
            >
              <strong>Summary:</strong> {article.description}
            </Typography>
            
            {article.image && (
              <CardMedia
                component="img"
                height="200"
                image={article.image}
                alt="Article"
                sx={{ 
                  mb: 2, 
                  borderRadius: 1,
                  border: isDarkMode ? '1px solid #424242' : 'none',
                  opacity: isDarkMode ? 0.9 : 1,
                  '&:hover': {
                    opacity: 1,
                    transform: 'scale(1.02)',
                    transition: 'all 0.3s ease',
                  },
                }}
              />
            )}
            
            <Button
              variant="contained"
              size="small"
              onClick={() => handleAnalyze(article)}
              sx={{
                background: isDarkMode 
                  ? 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)'
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                textTransform: 'none',
                marginRight: 1,
                '&:hover': {
                  background: isDarkMode
                    ? 'linear-gradient(135deg, #4338ca 0%, #6d28d9 100%)'
                    : 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                  transform: 'scale(1.05)',
                  boxShadow: isDarkMode 
                    ? '0 8px 25px rgba(79, 70, 229, 0.3)' 
                    : '0 8px 25px rgba(102, 126, 234, 0.3)',
                },
                transition: 'all 0.3s ease',
                boxShadow: isDarkMode 
                  ? '0 4px 15px rgba(79, 70, 229, 0.2)' 
                  : '0 4px 15px rgba(102, 126, 234, 0.2)',
              }}
            >
              ✨ Ask me about this
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={() => handleArticle(article)}
              sx={{
                background: isDarkMode 
                  ? 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)'
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                textTransform: 'none',
                '&:hover': {
                  background: isDarkMode
                    ? 'linear-gradient(135deg, #4338ca 0%, #6d28d9 100%)'
                    : 'linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)',
                  transform: 'scale(1.05)',
                  boxShadow: isDarkMode 
                    ? '0 8px 25px rgba(79, 70, 229, 0.3)' 
                    : '0 8px 25px rgba(102, 126, 234, 0.3)',
                },
                transition: 'all 0.3s ease',
                boxShadow: isDarkMode 
                  ? '0 4px 15px rgba(79, 70, 229, 0.2)' 
                  : '0 4px 15px rgba(102, 126, 234, 0.2)',
              }}
            >
              ✨ Related Articles
            </Button>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
};

export default NewsDisplay;