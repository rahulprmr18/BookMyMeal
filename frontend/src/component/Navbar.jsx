import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChangePasswordModal from '../pages/Auth/ChangePasswordModal';
import { removeToken } from '../services/LocalStorageService';
import { Modal, Button } from 'react-bootstrap';
import { FaCog } from 'react-icons/fa';

const Navbar = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [settingsDropdownOpen, setSettingsDropdownOpen] = useState(false);
  const [changePasswordModalOpen, setChangePasswordModalOpen] = useState(false);
  const [navbarOpen, setNavbarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef(null);
  const settingsDropdownRef = useRef(null);
  const navbarRef = useRef(null);

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const toggleSettingsDropdown = () => {
    setSettingsDropdownOpen(!settingsDropdownOpen);
  };

  const openChangePasswordModal = () => {
    setChangePasswordModalOpen(true);
  };

  const closeChangePasswordModal = () => {
    setChangePasswordModalOpen(false);
  };

  const handleLogout = () => {
    setLogoutModalOpen(true);
  };

  const confirmLogout = () => {
    removeToken('token');
    setLogoutModalOpen(false);
    navigate('/');
  };

  const cancelLogout = () => {
    setLogoutModalOpen(false);
  };

  const toggleNavbar = () => {
    setNavbarOpen(!navbarOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
      if (settingsDropdownRef.current && !settingsDropdownRef.current.contains(event.target)) {
        setSettingsDropdownOpen(false);
      }
      if (navbarRef.current && !navbarRef.current.contains(event.target)) {
        setNavbarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const openDisabledDatesList = () => {
    navigate('/disableDate');
  };

  return (
    <nav className="navbar navbar-expand-lg fixed-top">
      <div className="container-fluid">
        <div className="container head">
          <div className="navbar-brand">
            <div className="logoW-wrapper">
              <img src="images/logo-white.svg" alt="Rishabh Software" />
              <span>Meal Facility</span>
            </div>
          </div>
          <button 
            className="navbar-toggler" 
            type="button" 
            data-bs-toggle="collapse" 
            data-bs-target="#navbarSupportedContent" 
            aria-controls="navbarSupportedContent" 
            aria-expanded="false" 
            aria-label="Toggle navigation"
            onClick={toggleNavbar} // Toggle navbar collapse on click
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div ref={navbarRef} className={`collapse navbar-collapse ${navbarOpen ? 'show' : ''}`} id="navbarSupportedContent">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0">
              <li className="nav-item">
                <Link to="/calendar" className="nav-link">Calendar</Link>
              </li>
              <li className="nav-item">
                <Link to="/bookinglist" className="nav-link">Booking List</Link>
              </li>
              <li className="nav-item">
                <Link to="/createUser" className="nav-link">User</Link>
              </li>
            </ul>
            <div className="h-100 d-lg-inline-flex align-items-center">
              <ul className="app-nav" ref={settingsDropdownRef}>
                <li className={`dropdown ${settingsDropdownOpen ? 'show' : ''}`}>
                  <a className="app-nav__item dropdown-toggle" href="#" onClick={toggleSettingsDropdown} aria-haspopup="true" aria-expanded={settingsDropdownOpen ? 'true' : 'false'}>
                    <FaCog size={20} />
                  </a>
                  <ul className={`dropdown-menu settings-menu ${settingsDropdownOpen ? 'show' : ''}`} style={{ left: '-3rem' }}>
                    <li><button className="dropdown-item" onClick={openDisabledDatesList}>Disable Date</button></li>
                  </ul>
                </li>
              </ul>
              <ul className="app-nav" ref={dropdownRef}>
                <li className={`dropdown ${dropdownOpen ? 'show' : ''}`}>
                  <a className="app-nav__item dropdown-toggle" href="#" onClick={toggleDropdown} aria-haspopup="true" aria-expanded={dropdownOpen ? 'true' : 'false'}>Admin</a>
                  <ul className={`dropdown-menu settings-menu ${dropdownOpen ? 'show' : ''}`} style={{ left: '-3rem' }}>
                    <li><button className="dropdown-item" onClick={openChangePasswordModal}>Change Password</button></li>
                    <li><button className="dropdown-item" onClick={handleLogout}>Logout</button></li>
                  </ul>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
      <ChangePasswordModal isOpen={changePasswordModalOpen} onClose={closeChangePasswordModal} />
      <Modal show={logoutModalOpen} onHide={cancelLogout} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Logout</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to logout?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="primary" onClick={confirmLogout}>
            Logout
          </Button>
          <Button variant="secondary" onClick={cancelLogout}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
    </nav>
  );
}

export default Navbar;
