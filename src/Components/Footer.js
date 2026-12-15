import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
  
          <div className={"footer-Spacer"}>
            <span className="status-dot" aria-hidden="true">■</span>
            <span>SYSTEM ONLINE</span>
          </div>

          <div className="flat-text">
            <span>© {new Date().getFullYear()} Verse of the Sun</span>
            <span>|</span>
            <span>All Rights Reserved</span>
            <span>|</span>
            <span>Version 1.0.0</span>
          </div>
        
    </footer>
  );
};

export default Footer; 