import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Navbar from '../../component/Navbar';
import Footer from '../../component/Footer';
import AddBookingModal from './AddBookingModal';
import ReactHTMLTableToExcel from 'react-html-table-to-excel';
import { FaFileExcel, FaTrash } from 'react-icons/fa';
import CancelBookingPage from './CancelBookingPage';
import { Toaster, toast } from 'react-hot-toast';
import './AddBookingModal.css';

const BookingList = () => {
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState('Rishabh Employees');
  const [bookings, setBookings] = useState(null);
  const [filteredBookings, setFilteredBookings] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [isFilterApplied, setIsFilterApplied] = useState(false);
  const [showCancelPage, setShowCancelPage] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December'
  ];
  const years = Array.from({ length: 10 }, (_, i) => 2021 + i);

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    if (bookings && isFilterApplied) {
      handleFilter();
    }
  }, [selectedMonth, selectedYear, searchQuery]);

  const toggleModal = () => {
    setShowModal(!showModal);
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  const fetchBookings = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/booking/getbookings');
      const bookingsData = response.data.data;
      setBookings(bookingsData);
      setFilteredBookings(bookingsData);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const handleFilter = () => {
    if (!bookings) return;

    const filterByDate = (dates) => {
      if (selectedMonth && selectedYear) {
        return dates.some((date) => {
          const [day, month, year] = date.split('/');
          return (
            parseInt(day) &&
            parseInt(month) === months.indexOf(selectedMonth) + 1 &&
            parseInt(year) === parseInt(selectedYear)
          );
        });
      }
      return true;
    };

    const filterBySearchQuery = (booking) => {
      const search = searchQuery.toLowerCase();
      return (
        booking.employeeCode.toLowerCase().includes(search) ||
        booking.employeeName.toLowerCase().includes(search) ||
        booking.department.toLowerCase().includes(search) ||
        booking.mealType.toLowerCase().includes(search) ||
        booking.totalMealsBooked.toString().includes(search)
      );
    };

    const filteredData = {
      employeeBookings: bookings.employeeBookings.filter((booking) => filterByDate(booking.mealDates) && filterBySearchQuery(booking)),
      otherBookings: bookings.otherBookings.filter((booking) => filterByDate(booking.bookingDates))
    };

    setFilteredBookings(filteredData);
    setIsFilterApplied(true);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedMonth('');
    setSelectedYear('');
    setSearchQuery('');
    setIsFilterApplied(false);
    setFilteredBookings(bookings);
    setCurrentPage(1);
  };

  const renderTableRows = () => {
    if (!filteredBookings) return null;

    const activeBookings = activeTab === 'Rishabh Employees' ? filteredBookings.employeeBookings : filteredBookings.otherBookings;

    const sortedActiveBookings = activeBookings.sort((a, b) => {
      if (activeTab === 'Rishabh Employees') {
        return a.employeeCode.localeCompare(b.employeeCode);
      } else {
        return a.category.localeCompare(b.category);
      }
    });

    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;

    const currentRecords = sortedActiveBookings.slice(indexOfFirstRecord, indexOfLastRecord);
    if (currentRecords.length === 0) {
      return (
        <tr>
          <td colSpan={activeTab === 'Rishabh Employees' ? 7 : 5} className="text-center">
            No data available.
          </td>
        </tr>
      );
    }

    return currentRecords.map((booking, index) => (
      <tr key={index}>
        {activeTab === 'Rishabh Employees' ? (
          <>
            <td className="text-center">{booking.employeeCode}</td>
            <td className="text-center">{booking.employeeName}</td>
            <td className="text-center">{booking.department}</td>
            <td className="text-center">{booking.mealType}</td>
            <td className="text-center">{booking.totalMealsBooked}</td>
            <td className="text-center">{booking.mealDates.length > 1 ? `${booking.mealDates[0]} - ${booking.mealDates[booking.mealDates.length - 1]}` : booking.mealDates[0]}</td>
          </>
        ) : (
          <>
            <td className="text-center">{booking.category}</td>
            <td className="text-center">{booking.bookingDates.length > 1 ? `${booking.bookingDates[0]} - ${booking.bookingDates[booking.bookingDates.length - 1]}` : booking.bookingDates[0]}</td>
            <td className="text-center">{booking.count}</td>
            <td className="text-center">{booking.notes}</td>
          </>
        )}
        <td className="text-center">
          <button style={{ background: 'none', border: 'none' }} onClick={() => handleDeleteIconClick(booking)}>
            <FaTrash style={{ color: '#dc3545', cursor: 'pointer' }} />
          </button>
        </td>
      </tr>
    ));
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleSearchInputChange = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleMonthChange = (event) => {
    setSelectedMonth(event.target.value);
  };

  const handleYearChange = (event) => {
    setSelectedYear(event.target.value);
  };

  const handleDeleteIconClick = (employee) => {
    setSelectedEmployee(employee);
    setShowCancelPage(true);
  };

  const handleCancelBooking = async (employeeId) => {
    try {
      const response = await axios.post('http://localhost:8000/api/booking/cancelbooking', {
        id:        employeeId,
        category: activeTab === 'Rishabh Employees' ? 'Employees' : 'Others',
        email: selectedEmployee.email,
      });

      if (response.status === 200) {
        const updatedBookings = {
          employeeBookings: bookings.employeeBookings.filter((booking) => booking._id !== employeeId),
          otherBookings: bookings.otherBookings.filter((booking) => booking._id !== employeeId)
        };
        setBookings(updatedBookings);
        setFilteredBookings(updatedBookings);
        // toast.success('Booking cancelled successfully');
        // Hide the cancel page modal after successful cancellation
        setShowCancelPage(false);
        setSelectedEmployee(null);
      } else {
        toast.error('Failed to cancel booking');
      }
    } catch (error) {
      console.error('Error cancelling booking:', error);
      toast.error('Failed to cancel booking');
    }
  };

  const handleCloseCancelPage = () => {
    setShowCancelPage(false);
    setSelectedEmployee(null);
  };

  const handleOverlayClick = (event) => {
    if (event.target.className === 'modal-overlay') {
      handleCloseCancelPage();
    }
  };

  return (
    <>
      <Navbar />
      <div className="container-fluid">
        <div className="container pt-30 mb-30">
          <div className="container-head">
            <div className="container-left">
              <h3 className="container-title">Booking List</h3>
            </div>
            <div className="container-right">
              <button
                aria-label="Add Booking"
                className="btn btn-primary"
                onClick={toggleModal}
              >
                Add Booking
              </button>
            </div>
          </div>

          <div className="content-tab">
            <a
              className={`content-tab_link ${activeTab === 'Rishabh Employees' ? 'active' : ''}`}
              href="#"
              onClick={() => changeTab('Rishabh Employees')}
            >
              Rishabh Employees
            </a>
            <a
              className={`content-tab_link ${activeTab === 'Others' ? 'active' : ''}`}
              href="#"
              onClick={() => changeTab('Others')}
            >
              Others
            </a>
          </div>

          <div className="search-box d-flex justify-content-between align-items-center">
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={handleSearchInputChange}
              className="search-input"
            />
            <div className="d-flex align-items-center gap-2">
              <select
                className="form-control"
                value={selectedMonth}
                onChange={handleMonthChange}
                style={{ height: '38px', width: '150px' }}
              >
                <option value="">Select Month</option>
                {months.map((month, index) => (
                  <option key={index} value={month}>{month}</option>
                ))}
              </select>
              <select
                className="form-control"
                value={selectedYear}
                onChange={handleYearChange}
                style={{ height: '38px', width: '150px' }}
              >
                <option value="">Select Year</option>
                {years.map((year, index) => (
                  <option key={index} value={year}>{year}</option>
                ))}
              </select>
              <button
                className="btn btn-primary"
                onClick={isFilterApplied ? clearFilters : handleFilter}
                style={{ height: '38px', width: '90px' }}
              >
                {isFilterApplied ? 'Clear' : 'Filter'}
              </button>
              <ReactHTMLTableToExcel
                id="test-table-xls-button"
                className="btn btn-primary custom-export-button"
                table="table-to-xls"
                filename="booking_list"
                sheet="booking_data"
                buttonText={<FaFileExcel />}
                style={{ height: '38px', width: '80px' }}
              />
            </div>
          </div>

          <div className="table-responsive">
            <table id="table-to-xls" className="table table-hover responsive nowrap table-bordered">
              <thead>
                {activeTab === 'Rishabh Employees' ? (
                  <tr>
                    <th>Employee Code</th>
                    <th>Employee Name</th>
                    <th>Department</th>
                    <th>Meal Type</th>
                    <th>Total meals booked</th>
                    <th>Meal Dates</th>
                    <th>Action</th>
                  </tr>
                ) : (
                  <tr>
                    <th>Category</th>
                    <th>Booking Dates</th>
                    <th>Count</th>
                    <th>Notes</th>
                    <th>Action</th>
                  </tr>
                )}
              </thead>
              <tbody>
                {renderTableRows()}
              </tbody>
            </table>
          </div>

          {filteredBookings && (
            <nav aria-label="Page navigation">
              <ul className="pagination justify-content-center">
                {Array.from({ length: Math.ceil(activeTab === 'Rishabh Employees' ? filteredBookings.employeeBookings.length / recordsPerPage : filteredBookings.otherBookings.length / recordsPerPage) }, (_, i) => (
                  <li key={i} className={`page-item ${i + 1 === currentPage ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => handlePageChange(i + 1)}>{i + 1}</button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>

      <AddBookingModal isOpen={showModal} toggleModal={toggleModal} fetchBookings={fetchBookings} />
      {showCancelPage && selectedEmployee && (
        <div className="modal-overlay" onClick={handleOverlayClick}>
          <div className="cancel-page-modal">
            <CancelBookingPage
              employeeDetails={selectedEmployee}
              activeTab={activeTab}
              onCancel={handleCloseCancelPage}
              onCancelSuccess={handleCancelBooking}
            />
          </div>
        </div>
      )}
      <Footer />
      <Toaster />
    </>
  );
};

export default BookingList;
