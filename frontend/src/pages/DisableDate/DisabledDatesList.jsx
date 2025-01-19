import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Spinner } from 'react-bootstrap';
import Navbar from '../../component/Navbar';
import Footer from '../../component/Footer';
import DisableDateModal from '../DisableDate/DisableDateModal';
import { toast, Toaster } from 'react-hot-toast'; 

const Pagination = ({ currentPage, itemsPerPage, totalItems, paginate }) => {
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
};

const DisabledDatesList = () => {
  const [dates, setDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    const fetchDisabledDates = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/disabledbooking/getdisableddates');
        setDates(response.data.data.disabledBookings);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchDisabledDates();
  }, []);

  // Logic to get current items
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = dates.slice(indexOfFirstItem, indexOfLastItem);

  // Change page
  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleShowModal = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleAddDate = (newDate) => {
    setDates([...dates, newDate]);
    handleCloseModal();
    toast.success('Date added successfully');
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Spinner animation="border" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'red' }}>
          <p>Error fetching data: {error.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Navbar />
      <Toaster />
      <div className="container" style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h5 style={{ margin: '0' }}>Disabled Dates</h5>
          <Button variant="primary" onClick={handleShowModal} style={{ margin: '10px 0' }}>
            Add Date
          </Button>
        </div>
        <Table striped bordered hover style={{ marginTop: '20px', border: '1px solid #dee2e6', textAlign: 'center' }}>
          <colgroup>
            <col style={{ width: 'auto' }} />
            <col style={{ width: 'auto' }} />
            <col style={{ width: 'auto' }} />
          </colgroup>
          <thead>
            <tr>
              <th>Sr.No</th>
              <th>Date</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((date, index) => (
              <tr key={index + indexOfFirstItem}>
                <td>{index + indexOfFirstItem + 1}</td>
                <td>{date.date}</td>
                <td>{date.reason}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        <Pagination
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          totalItems={dates.length}
          paginate={paginate}
        />
      </div>
      <Footer />

      <Modal show={showModal} onHide={handleCloseModal} centered>
        <DisableDateModal onClose={handleCloseModal} onAdd={handleAddDate} />
      </Modal>
    </div>
  );
};

export default DisabledDatesList;
