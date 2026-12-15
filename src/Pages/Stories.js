import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { scanTextFiles, getFileInfo } from '../services/FileScannerService.js';

const Stories = () => {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadStories();
  }, []);

  const loadStories = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load the story files listed in public/story-files
      const scanResult = await scanTextFiles(`${process.env.PUBLIC_URL}/story-files/`);
      
      if (scanResult.success) {
        // Get detailed information for each file
        const detailedStories = await Promise.all(
          scanResult.data.files.map(async (file) => {
            const fileInfo = await getFileInfo(file.path);
            return fileInfo.success ? fileInfo.data : null;
          })
        );
        
        // Filter out any failed file reads
        const validStories = detailedStories.filter(story => story !== null);
        setStories(validStories);
      } else {
        setError(scanResult.error.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStoryClick = (story) => {
    // Navigate to individual story route
    const storyTitle = story.title.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '-').toLowerCase();
    navigate(`/story/${storyTitle}`);
  };

  

  if (loading) {
    return (
      <div className="loading-terminal">
        <div className="terminal-line">SCANNING STORY ARCHIVE...</div>
        <div className="terminal-cursor">_</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-terminal">
        <div className="terminal-line">ERROR: {error}</div>
        <button onClick={loadStories} className="retry-terminal">RETRY</button>
      </div>
    );
  }

  return (
    <div className="stories-container">
      <div className="stories-page-heading">
        <h1>Stories</h1>
      </div>
      <div className="stories-grid">
        {stories.map((story, index) => (
          <div 
            key={index} 
            className="story-terminal"
            role="link"
            tabIndex={0}
            onClick={() => handleStoryClick(story)}
            onKeyDown={(e) => e.key === 'Enter' && handleStoryClick(story)}
          >
            <div className="terminal-header">
              <span className="file-path">/{story.fileName}.txt</span>
              <span className="file-size">{story.fileSize} bytes</span>
            </div>
            <div className="terminal-content">
              <div className="story-title">{story.title}</div>
              <div className="story-stats">
                <span className="stat">LINES: {story.lineCount}</span>
                <span className="stat">WORDS: {story.wordCount}</span>
              </div>
              <div className="story-preview">
                {story.firstLine.length > 80 
                  ? `${story.firstLine.substring(0, 80)}...` 
                  : story.firstLine}
              </div>
            </div>
            <div className="terminal-footer">
              <span className="access-code">ACCESS_READ</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Stories; 