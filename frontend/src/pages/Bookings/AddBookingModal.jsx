import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './AddBookingModal.css';

const EmployeesBooking = ({ employeesState, handleAccountChange, handleClearSearch, handleSelectAllEmployees, handleEmployeeSelection, handleDateRangeChange, disabledDates }) => {
  return (
    <>
      <div className="form-group">
        <label>Select Date Range</label>
        <DatePicker
          selectsRange
          startDate={employeesState.selectedDateRange.start}
          endDate={employeesState.selectedDateRange.end}
          onChange={handleDateRangeChange}
          minDate={new Date()}
          filterDate={(date) => {
            const formattedDate = date.toLocaleDateString('en-GB');
            return date.getDay() !== 0 && date.getDay() !== 6 && !disabledDates.includes(formattedDate);
          }}
          dateFormat="dd/MM/yyyy"
          className="form-control"
          isClearable
          placeholderText="Select a date range"
          required
        />
      </div>
      <div className="form-group">
        <label>Select Account</label>
        <div className="search-wrapper">
          <input type="text" className="form-control" value={employeesState.selectedAccount} onChange={handleAccountChange} placeholder="Search by employee code, name, or department" required />
          <i className="icon-search search-icon"></i>
        </div>
      </div>
      <button className="btn btn-secondary btn-sm mb-3" onClick={handleClearSearch}>Clear Search</button>
      {employeesState.searchMessage && <p>{employeesState.searchMessage}</p>}
      <div className="form-group">
        <label>Select Employees</label>
        {employeesState.filteredEmployees.length > 0 && (
          <div className="table-responsive">
            <table className="table table-hover responsive nowrap table-bordered">
              <thead>
                <tr>
                  <th>
                    <div className="form-group mb-0">
                      <label className="custom-checkbox">
                        <input className="checkbox__input" type="checkbox" checked={employeesState.selectedEmployees.length === employeesState.filteredEmployees.length} onChange={handleSelectAllEmployees} />
                        <span className="checkbox__checkmark"></span>
                      </label>
                    </div>
                  </th>
                  <th>Employee ID</th>
                  <th>Employee Name</th>
                  <th>Department</th>
                </tr>
              </thead>
              <tbody>
                {employeesState.filteredEmployees.map(employee => (
                  <tr key={employee.id}>
                    <td>
                      <div className="form-group mb-0">
                        <label className="custom-checkbox m-0">
                          <input className="checkbox__input" type="checkbox" checked={employeesState.selectedEmployees.includes(employee.id)} onChange={() => handleEmployeeSelection(employee.id)} />
                          <span className="checkbox__checkmark"></span>
                        </label>
                      </div>
                    </td>
                    <td>{employee.id}</td>
                    <td>{`${employee.firstName} ${employee.lastName}`}</td>
                    <td>{employee.department}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
};

const OthersBooking = ({ getCategoryState, handleBookingCountChange, handleNotesChange, handleDateRangeChange, disabledDates }) => {
  return (
    <>
      <div className="form-group">
        <label>Select Date Range</label>
        <DatePicker
          selectsRange
          startDate={getCategoryState().selectedDateRange.start}
          endDate={getCategoryState().selectedDateRange.end}
          onChange={handleDateRangeChange}
          minDate={new Date()}
          filterDate={(date) => {
            const formattedDate = date.toLocaleDateString('en-GB');
            return date.getDay() !== 0 && date.getDay() !== 6 && !disabledDates.includes(formattedDate);
          }}
          dateFormat="dd/MM/yyyy"
          className="form-control"
          isClearable
          placeholderText="Select a date range"
          required
        />
      </div>
      <div className="form-group">
        <label>Booking Count</label>
        <input type="number" className="form-control" value={getCategoryState().bookingCount} onChange={handleBookingCountChange} placeholder="Enter booking count" min="1" required />
      </div>
      <div className="form-group">
        <label>Notes</label>
        <textarea className="form-control" value={getCategoryState().notes} onChange={handleNotesChange} placeholder="Enter any notes" pattern="[A-Za-z ]+" required />
      </div>
    </>
  );
};

const AddBookingModal = ({ isOpen, toggleModal, fetchBookings, handlePagination }) => {
  const [selectedCategory, setSelectedCategory] = useState('Employees');
  const [selectedMeal, setSelectedMeal] = useState('Lunch');
  const [loading, setLoading] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [disabledDates, setDisabledDates] = useState([]);

  const [employeesState, setEmployeesState] = useState({
    selectedDateRange: { start: null, end: null },
    selectedAccount: '',
    selectedEmployees: [],
    employeeData: [],
    filteredEmployees: [],
    searchMessage: ''
  });

  const [nonEmployeesState, setNonEmployeesState] = useState({
    selectedDateRange: { start: null, end: null },
    bookingCount: '50',
    notes: ''
  });

  const [customBookingState, setCustomBookingState] = useState({
    selectedDateRange: { start: null, end: null },
    bookingCount: '50',
    notes: ''
  });

  useEffect(() => {
    if (isOpen && selectedCategory === 'Employees') {
      fetchEmployeeData();
    }
  }, [isOpen, selectedCategory]);

  useEffect(() => {
    if (selectedCategory === 'Employees') {
      filterEmployees();
    }
  }, [selectedCategory, employeesState.selectedAccount, employeesState.employeeData]);

  useEffect(() => {
    fetchDisabledDates();
  }, []);

  const fetchDisabledDates = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/disabledbooking/getdisableddates');
      setDisabledDates(response.data.data.disabledBookings.map(booking => booking.date));
    } catch (error) {
      toast.error('Error fetching disabled dates.');
      console.error('Error fetching disabled dates:', error);
    }
  };

  const fetchEmployeeData = async () => {
    try {
      const response = await axios.get('http://localhost:8000/api/user/getallusers');
      const employees = response.data.filter(user => user.category === 'employee');
      setEmployeesState(prevState => ({
        ...prevState,
        employeeData: employees
      }));
    } catch (error) {
      toast.error('Error fetching employee data.');
      console.error('Error fetching employee data:', error);
    }
  };

  const handleCategoryChange = (e) => {
    setSelectedCategory(e.target.value);
  };

  const handleMealChange = (e) => {
    setSelectedMeal(e.target.value);
  };

  const handleDateRangeChange = (dates) => {
    const [start, end] = dates;
    updateCategoryState('selectedDateRange', { start, end });
  };

  const handleAccountChange = (e) => {
    updateCategoryState('selectedAccount', e.target.value);
  };

  const handleNotesChange = (e) => {
    const value = e.target.value;
    if (/^[a-zA-Z\s]*$/.test(value) || value === '') {
      updateCategoryState('notes', value);
    } else {
      toast.error('Notes can only contain alphabets and spaces.');
    }
  };

  const handleBookingCountChange = (e) => {
    updateCategoryState('bookingCount', e.target.value);
  };

  const handleEmployeeSelection = (employeeId) => {
    setEmployeesState(prevState => {
      const index = prevState.selectedEmployees.indexOf(employeeId);
      if (index === -1) {
        return {
          ...prevState,
          selectedEmployees: [...prevState.selectedEmployees, employeeId]
        };
      } else {
        return { ...prevState, selectedEmployees: prevState.selectedEmployees.filter(id => id !== employeeId) };
      }
    });
  };

  const handleSelectAllEmployees = () => {
    setEmployeesState(prevState => {
      if (prevState.selectedEmployees.length === prevState.filteredEmployees.length) {
        return { ...prevState, selectedEmployees: [] };
      } else {
        return { ...prevState, selectedEmployees: prevState.filteredEmployees.map(employee => employee.id) };
      }
    });
  };

  const handleClearSearch = () => {
    updateCategoryState('selectedAccount', '');
  };

  const filterEmployees = () => {
    setEmployeesState(prevState => {
      const searchValue = prevState.selectedAccount.toLowerCase();
      if (searchValue.trim() === '') {
        return { ...prevState, filteredEmployees: prevState.employeeData.slice(0, 10), searchMessage: '' };
      }
      const filtered = prevState.employeeData.filter(employee => {
        const { id, firstName, lastName, department } = employee;
        return (
          id.toLowerCase().includes(searchValue) ||
          `${firstName} ${lastName}`.toLowerCase().includes(searchValue) ||
          department.toLowerCase().includes(searchValue)
        );
      });
      return {
        ...prevState,
        filteredEmployees: filtered,
        searchMessage: filtered.length === 0 ? 'No matching records found.' : ''
      };
    });
  };

  const handleSubmit = async () => {
    setLoading(true);
    setButtonLoading(true);

    // Show loader for 2 seconds
    setTimeout(async () => {
      try {
        let bookingData = null;
        if (selectedCategory === 'Employees') {
          const allDates = generateDateRange(employeesState.selectedDateRange.start, employeesState.selectedDateRange.end);
          const filteredDates = allDates.filter(date => !disabledDates.includes(date.toLocaleDateString('en-GB')));
          if (filteredDates.length === 0 || employeesState.selectedEmployees.length === 0) {
            throw new Error('Please fill in all fields.');
          }
          bookingData = {
            category: selectedCategory,
            bookings: employeesState.selectedEmployees.map(employeeId => {
              const employee = employeesState.employeeData.find(emp => emp.id === employeeId);
              return {
                employeeCode: employee.id,
                employeeName: `${employee.firstName} ${employee.lastName}`,
                department: employee.department,
                email: employee.email, // Include email here
                mealType: selectedMeal,
                totalMealsBooked: filteredDates.length,
                mealDates: filteredDates.map(date => date.toISOString())
              };
            }),
            mealType: selectedMeal
          };
        } else {
          const allDates = generateDateRange(getCategoryState().selectedDateRange.start, getCategoryState().selectedDateRange.end);
          const filteredDates = allDates.filter(date => !disabledDates.includes(date.toLocaleDateString('en-GB')));
          if (filteredDates.length === 0 || getCategoryState().bookingCount === '' || getCategoryState().notes === '') {
            throw new Error('Please fill in all fields.');
          }
          bookingData = {
            category: selectedCategory,
            bookingDates: filteredDates.map(date => date.toISOString()),
            count: parseInt(getCategoryState().bookingCount, 10),
            notes: getCategoryState().notes,
            mealType: selectedMeal
          };
        }

        await axios.post('http://localhost:8000/api/booking/bookmeal', bookingData);
        setLoading(false);
        setButtonLoading(false);

        // Show toast message after successful booking
        toast.success('Meal Booked Successfully!');
        resetFormFields();
        toggleModal();
        fetchBookings();
      } catch (error) {
        setLoading(false);
        setButtonLoading(false);
        toast.error(error.message);
        console.error('Error making booking:', error);
      }
    }, 2000); // 2 seconds delay
  };

  const resetFormFields = () => {
    setSelectedCategory('Employees');
    setSelectedMeal('Lunch');
    setEmployeesState({
      selectedDateRange: { start: null, end: null },
      selectedAccount: '',
      selectedEmployees: [],
      employeeData: [],
      filteredEmployees: [],
      searchMessage: ''
    });
    setNonEmployeesState({
      selectedDateRange: { start: null, end: null },
      bookingCount: '50',
      notes: ''
    });
    setCustomBookingState({
      selectedDateRange: { start: null, end: null },
      bookingCount: '50',
      notes: ''
    });
  };

  const getCategoryState = () => {
    switch (selectedCategory) {
      case 'Employees':
        return employeesState;
      case 'Non Employees':
        return nonEmployeesState;
      case 'Custom Booking':
        return customBookingState;
      default:
        return {};
    }
  };

  const updateCategoryState = (field, value) => {
    switch (selectedCategory) {
      case 'Employees':
        setEmployeesState(prevState => ({
          ...prevState,
          [field]: value
        }));
        break;
      case 'Non Employees':
        setNonEmployeesState(prevState => ({
          ...prevState,
          [field]: value
        }));
        break;
      case 'Custom Booking':
        setCustomBookingState(prevState => ({
          ...prevState,
          [field]: value
        }));
        break;
      default:
        break;
    }
  };

  const generateDateRange = (startDate, endDate) => {
    const dateArray = [];
    let currentDate = new Date(startDate);
    while (currentDate <= endDate) {
      const day = currentDate.getDay();
      if (day !== 0 && day !== 6) { // Exclude weekends
        dateArray.push(new Date(currentDate));
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return dateArray;
  };

  if (!isOpen) return null;

  return (
    <div className={`modal fade show ${isOpen ? 'active' : ''}`} style={{ display: isOpen ? 'block' : 'none' }} tabIndex="-1">
    <Toaster />
    <div className="modal-dialog modal-md" role="document">
      <div className="modal-content">
        <div className="modal-header">
          <h5 className="modal-title">Add Booking</h5>
          <button type="button" className="close" onClick={toggleModal}>
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="modal-body">
          {loading && <div className="loading-overlay"><div className="loader"></div></div>}
          <form>
            <div className="form-group custom-radio">
              <label>Select Category</label>
              <div className="d-flex align-content-center justify-content-start">
                <div className="radio-block">
                  <input type="radio" id="employees" name="category-group" value="Employees" checked={selectedCategory === 'Employees'} onChange={handleCategoryChange} />
                  <label htmlFor="employees" className="mr-0">Employees</label>
                </div>
                <div className="radio-block">
                  <input type="radio" id="non-employees" name="category-group" value="Non Employees" checked={selectedCategory === 'Non Employees'} onChange={handleCategoryChange} />
                  <label htmlFor="non-employees" className="mr-0">Non Employees</label>
                </div>
                <div className="radio-block">
                  <input type="radio" id="custom-booking" name="category-group" value="Custom Booking" checked={selectedCategory === 'Custom Booking'} onChange={handleCategoryChange} />
                  <label htmlFor="custom-booking" className="mr-0">Custom Booking</label>
                </div>
              </div>
            </div>
            <div className="form-group custom-radio">
              <label>Select Meal Type</label>
              <div className="d-flex align-content-center justify-content-start">
                <div className="radio-block">
                  <input type="radio" id="lunch" name="meal-group" value="Lunch" checked={selectedMeal === 'Lunch'} onChange={handleMealChange} />
                  <label htmlFor="lunch" className="mr-0">Lunch</label>
                </div>
                <div className="radio-block">
                  <input type="radio" id="dinner" name="meal-group" value="Dinner" checked={selectedMeal === 'Dinner'} onChange={handleMealChange} />
                  <label htmlFor="dinner" className="mr-0">Dinner</label>
                </div>
              </div>
            </div>
            {selectedCategory === 'Employees' ? (
              <EmployeesBooking
                employeesState={employeesState}
                handleAccountChange={handleAccountChange}
                handleClearSearch={handleClearSearch}
                handleSelectAllEmployees={handleSelectAllEmployees}
                handleEmployeeSelection={handleEmployeeSelection}
                handleDateRangeChange={handleDateRangeChange}
                disabledDates={disabledDates}
              />
            ) : (
              <OthersBooking
                getCategoryState={getCategoryState}
                handleBookingCountChange={handleBookingCountChange}
                handleNotesChange={handleNotesChange}
                handleDateRangeChange={handleDateRangeChange}
                disabledDates={disabledDates}
              />
            )}
          </form>
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-outline-primary" onClick={toggleModal}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={buttonLoading}>
            {buttonLoading ? <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> : 'Book'}
          </button>
        </div>
      </div>
    </div>
  </div>
);
};

export default AddBookingModal;


