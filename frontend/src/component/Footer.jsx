import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <div className="footer" style={{ position: "relative", bottom: "0", width: "100%", backgroundColor: "#f8f9fa", padding: "20px 0" }}>
      <div className="container">
        <div className="footer-block">
          {/* <Link to="#">Home</Link> Assuming this is the correct route to your home page */}
          <p style={{ margin: "0" }}>Copyright © 2024 Rishabh Software. All Rights Reserved.</p>
          <div className="social">
            <a href="https://www.facebook.com/rishabhsoft/" aria-label="Facebook" target="_blank" rel="noopener noreferrer"><i className="icon-facebook"></i></a>
            <a href="https://www.instagram.com/rishabhsoft/?hl=en" aria-label="Instagram" target="_blank" rel="noopener noreferrer"><i className="icon-instagram"></i></a>
            <a href="https://www.linkedin.com/company/rishabh-software/" aria-label="Linkedin" target="_blank" rel="noopener noreferrer"><i className="icon-linkedin"></i></a>
            <a href="https://twitter.com/RishabhSoft" aria-label="Twitter" target="_blank" rel="noopener noreferrer"><i className="icon-twitter"></i></a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Footer;
