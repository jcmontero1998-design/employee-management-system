import React from 'react';

const Footer: React.FC = () => {

  return (
    <footer className="footer mt-auto bg-white border-top">
      <div className="container-fluid px-4">
        <div className="d-flex justify-content-between align-items-center">
          <span className="text-muted small fw-bold">
            @2025 | All rights reserved - Employee Management System
          </span>
          <span className="text-muted small">
            <strong>Version</strong> 1.0
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;