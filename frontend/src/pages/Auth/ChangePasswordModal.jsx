// frontend/src/components/ChangePasswordModal.js
import React, { useState } from 'react';
import { Box, Button, Alert } from '@mui/material';
import { useChangeUserPasswordMutation } from '../../services/userAuthApi';
import { getToken } from '../../services/LocalStorageService';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [showToast, setShowToast] = useState(false); // State to control toast display
  const [changeUserPassword] = useChangeUserPasswordMutation();

  const handleSaveChanges = async () => {
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const token = getToken('token');
    const actualData = {
      oldPassword,
      newPassword,
      confirmPassword
    };

    try {
      const res = await changeUserPassword({ actualData, token });
      if (res.error) {
        setError(res.error.data.message);
      } else if (res.data.status === 'success') {
        onClose();
        toast.success('Password changed successfully!', { autoClose: 2000 });
      } else {
        setError(res.data.message);
      }
    } catch (error) {
      console.error(error);
      setError('Unable to change password');
    }
  };

  return (
    <div className={`modal fade ${isOpen ? 'show' : ''}`} tabIndex="-1" role="dialog" style={{ display: isOpen ? 'block' : 'none' }}>
      <div className="modal-dialog modal-dialog-centered" role="document">
        <div className="modal-content" style={modalContentStyle}>
          <div className="modal-header" style={modalHeaderStyle}>
            <h5 className="modal-title">Change Password</h5>
            <button type="button" className="close" onClick={onClose} style={buttonCommonStyle}>
              <span aria-hidden="true">&times;</span>
            </button>
          </div>
          <div className="modal-body">
            <Box component="form" noValidate sx={{ mt: 1 }}>
              <div className="form-group">
                <label htmlFor="oldPassword">Old Password</label>
                <input type="password" className="form-control" id="oldPassword" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} style={inputStyle} />
              </div>
              <div className="form-group">
                <label htmlFor="newPassword">New Password</label>
                <input type="password" className="form-control" id="newPassword" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={inputStyle} />
              </div>
              <div className="form-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input type="password" className="form-control" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={inputStyle} />
                {error && <Alert severity="error" style={alertStyle}>{error}</Alert>}
              </div>
            </Box>
          </div>
          <div className="modal-footer" style={modalFooterStyle}>
            <Button variant="contained" onClick={onClose} style={{ ...buttonCommonStyle, backgroundColor: 'gray' }}>Close</Button>
            <Button variant="contained" onClick={handleSaveChanges} style={{ ...buttonCommonStyle, backgroundColor: 'red' }}>Save changes</Button>
          </div>
        </div>
      </div>
      {showToast && <ToastContainer />} {/* Render ToastContainer only when showToast is true */}
    </div>
  );
};

const modalContentStyle = {
  boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
  borderRadius: '10px',
  backgroundColor: '#f7f7f7',
  padding: '20px',
};

const modalHeaderStyle = {
  borderBottom: '1px solid #dee2e6',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const buttonCommonStyle = {
  color: 'white',
  border: 'none',
  padding: '10px 20px',
  borderRadius: '5px',
  cursor: 'pointer',
  marginRight: '10px',
  width: '100px',
};

const inputStyle = {
  marginBottom: '15px',
  padding: '10px',
  borderRadius: '5px',
  border: '1px solid #ced4da',
};

const alertStyle = {
  marginTop: '10px',
};

const modalFooterStyle = {
  borderTop: '1px solid #dee2e6',
  display: 'flex',
  justifyContent: 'flex-end',
  alignItems: 'center',
};

export default ChangePasswordModal;
