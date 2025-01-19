import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../../component/Navbar';
import Footer from '../../component/Footer';
import UserForm from './UserForm';
import { FaTimes, FaEdit, FaTrash } from 'react-icons/fa';
import { Modal, Button } from 'react-bootstrap';
import toast, { Toaster } from 'react-hot-toast';

function CreateUser() {
  const [showForm, setShowForm] = useState(false);
  const [userCategory, setUserCategory] = useState('employee');
  const [employeeData, setEmployeeData] = useState([]);
  const [othersData, setOthersData] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userIdToDelete, setUserIdToDelete] = useState(null);
  const [editUserData, setEditUserData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10); // Changed to show 10 records per page

  useEffect(() => {
    fetchData();
  }, [currentPage, userCategory]); // Trigger fetch data on category or page change

  const fetchData = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/user/getallusers');
      const users = response.data;
      setEmployeeData(users.filter(user => user.category === 'employee').sort((a, b) => a.id.localeCompare(b.id)));
      setOthersData(users.filter(user => user.category === 'others').sort((a, b) => a.id.localeCompare(b.id)));
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleCreateUserClick = () => {
    setEditUserData(null); // Reset edit user data
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
  };

  const handleUserCategoryChange = (category) => {
    setUserCategory(category);
    setCurrentPage(1); // Reset page when changing category
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1); // Reset page when changing search term
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setCurrentPage(1); // Reset page when clearing search
  };

  const filteredData = (data) => {
    return data.filter(user =>
      user.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.phone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.department.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const handleFormData = async (formData) => {
    try {
      let saveResponse;
      if (editUserData) {
        saveResponse = await axios.put(`http://localhost:8000/api/user/update/${editUserData._id}`, formData);
      } else {
        // Check if user with the same email or id already exists for new user creation
        const response = await axios.get(`http://localhost:8000/api/user/checkexists?id=${formData.id}&email=${formData.email}`);
        if (response.data.exists) {
          toast.error('User with the same email or ID already exists');
          return;
        }
        saveResponse = await axios.post('http://localhost:8000/api/user/create', formData);
      }
      console.log('User saved successfully!');
      fetchData(); // Refresh data after creating or updating a user
      setShowForm(false); // Close the form after submission
      toast.success('User saved successfully!');
    } catch (error) {
      console.error('Error saving user:', error);
    }
  };

  const handleOpenDeleteModal = (userId) => {
    setUserIdToDelete(userId);
    setShowDeleteModal(true);
  };

  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setUserIdToDelete(null);
  };

  const handleEditUser = (user) => {
    setEditUserData(user);
    setShowForm(true);
  };

  const handleSoftDelete = async () => {
    try {
      const response = await axios.delete(`http://localhost:8000/api/user/delete/${userIdToDelete}`);
      if (response.data.status === "success") {
        console.log('User deleted successfully!');
        toast.success('User deleted successfully!');
        // Update the state after deleting a record
        if (employeeData.some(user => user._id === userIdToDelete)) {
          setEmployeeData(prevData => prevData.filter(user => user._id !== userIdToDelete));
        }
        if (othersData.some(user => user._id === userIdToDelete)) {
          setOthersData(prevData => prevData.filter(user => user._id !== userIdToDelete));
        }
      } else {
        console.error('Error deleting user. Please try again.');
        toast.error('Error deleting user. Please try again.');
      }
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error('Error deleting user. Please try again.');
    }
    setShowDeleteModal(false); // Close the delete confirmation modal
  };

  // Pagination Logic
  const indexOfLastRecord = currentPage * recordsPerPage;
  const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
  const currentEmployeeData = filteredData(employeeData).slice(indexOfFirstRecord, indexOfLastRecord);
  const currentOthersData = filteredData(othersData).slice(indexOfFirstRecord, indexOfLastRecord);

  const paginate = pageNumber => setCurrentPage(pageNumber);

  return (
    <div className="wrapper">
      <Navbar />
      <div className="container-fluid">
        <div className="container pt-30 mb-30">
          <div className="container-head">
            <div className="container-left">
              <h3 className="container-title">Users List</h3>
            </div>
            <div className="container-right">
              <button onClick={handleCreateUserClick} className="btn btn-primary">Create User</button>
            </div>
          </div>

          <div className="content-tab">
            <a className={`content-tab_link ${userCategory === 'employee' ? 'active' : ''}`} href="#" onClick={() => handleUserCategoryChange('employee')}>Rishabh Employees</a>
            <a className={`content-tab_link ${userCategory === 'others' ? 'active' : ''}`} href="#" onClick={() => handleUserCategoryChange('others')}>Others</a>
          </div>
          <div className="content">
            <div className="search-wrapper" style={{ position: 'relative', display: 'inline-block' }}>
              <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="search-input"
                style={{ paddingRight: '25px', marginTop: "10px" }}
              />
              {searchTerm && (
                <FaTimes
                  className="clear-search-icon"
                  onClick={handleClearSearch}
                  style={{
                    position: 'absolute',
                    right: '5px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    cursor: 'pointer'
                  }}
                />
              )}
            </div>
            {userCategory === 'employee' && (
              <EmployeeTable
                data={currentEmployeeData}
                handleOpenDeleteModal={handleOpenDeleteModal}
                handleEditUser={handleEditUser}
              />
            )}
            {userCategory === 'others' && (
              <OthersTable
                data={currentOthersData}
                handleOpenDeleteModal={handleOpenDeleteModal}
                handleEditUser={handleEditUser}
              />
            )}

            {/* Pagination */}
            {userCategory === 'employee' && (
              <Pagination
                currentPage={currentPage}
                itemsPerPage={recordsPerPage}
                totalItems={filteredData(employeeData).length}
                paginate={paginate}
              />
            )}
            {userCategory === 'others' && (
              <Pagination
                currentPage={currentPage}
                itemsPerPage={recordsPerPage}
                totalItems={filteredData(othersData).length}
                paginate={paginate}
              />
            )}
          </div>
        </div>
      </div>
      <Footer />
      {showForm && <UserForm onClose={handleCloseForm} onFormData={handleFormData} initialData={editUserData} />}
      <Modal show={showDeleteModal} onHide={handleCloseDeleteModal} centered>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure you want to delete this user?</Modal.Body>
        <Modal.Footer>
        <Button variant="danger" onClick={handleSoftDelete}>
            Delete
          </Button>
          <Button variant="secondary" onClick={handleCloseDeleteModal}>
            Cancel
          </Button>
        </Modal.Footer>
      </Modal>
      <Toaster />
    </div>
  );
}

function EmployeeTable({ data, handleOpenDeleteModal, handleEditUser }) {
  return (
    <div className="table-responsive">
      <table className="table table-styled">
        <thead>
          <tr>
            <th>ID</th>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Department</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((user, index) => (
              <tr key={index}>
                <td style={{ textAlign: 'center' }}>{user.id}</td>
                <td style={{ textAlign: 'center' }}>{user.firstName}</td>
                <td style={{ textAlign: 'center' }}>{user.lastName}</td>
                <td style={{ textAlign: 'center' }}>{user.email}</td>
                <td style={{ textAlign: 'center' }}>{user.phone}</td>
                <td style={{ textAlign: 'center' }}>{user.department}</td>
                <td style={{ textAlign: 'center' }}>
                  <FaEdit
                    style={{ color: 'blue', marginRight: '5px', cursor: 'pointer' }}
                    onClick={() => handleEditUser(user)}
                  />
                  <FaTrash
                    style={{ color: 'red', cursor: 'pointer' }}
                    onClick={() => handleOpenDeleteModal(user._id)}
                  />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" style={{ textAlign: 'center' }}>No records found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function OthersTable({ data, handleOpenDeleteModal, handleEditUser }) {
  return (
    <div className="table-responsive">
      <table className="table table-styled">
        <thead>
          <tr>
            <th>ID</th>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Department</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 ? (
            data.map((user, index) => (
              <tr key={index}>
                <td style={{ textAlign: 'center' }}>{user.id}</td>
                <td style={{ textAlign: 'center' }}>{user.firstName}</td>
                <td style={{ textAlign: 'center' }}>{user.lastName}</td>
                <td style={{ textAlign: 'center' }}>{user.email}</td>
                <td style={{ textAlign: 'center' }}>{user.phone}</td>
                <td style={{ textAlign: 'center' }}>{user.department}</td>
                <td style={{ textAlign: 'center' }}>
                  <FaEdit
                    style={{ color: 'blue', marginRight: '5px', cursor: 'pointer' }}
                    onClick={() => handleEditUser(user)}
                  />
                  <FaTrash
                    style={{ color: 'red', cursor: 'pointer' }}
                    onClick={() => handleOpenDeleteModal(user._id)}
                  />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" style={{ textAlign: 'center' }}>No records found</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Pagination({ currentPage, itemsPerPage, totalItems, paginate }) {
  const pageNumbers = [];

  for (let i = 1; i <= Math.ceil(totalItems / itemsPerPage); i++) {
    pageNumbers.push(i);
  }

  return (
    <nav aria-label="Page navigation">
      <ul className="pagination justify-content-center">
        {pageNumbers.map(number => (
          <li key={number} className={`page-item ${number === currentPage ? 'active' : ''}`}>
            <button className="page-link" onClick={() => paginate(number)}>{number}</button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default CreateUser;
