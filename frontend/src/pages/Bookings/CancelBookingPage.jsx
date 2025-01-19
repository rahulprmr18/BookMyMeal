import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import './AddBookingModal.css';

const CancelBookingPage = ({ employeeDetails, activeTab, onCancel, onCancelSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [cancelButtonText, setCancelButtonText] = useState('Cancel Booking');

  const handleCancelBooking = async () => {
    setIsLoading(true);
    setCancelButtonText('Cancelling Booking...');

    try {
      await axios.post('http://localhost:8000/api/booking/cancelbooking', {
        id: employeeDetails._id,
        category: activeTab === 'Rishabh Employees' ? 'Employees' : 'Others'
      });

      onCancelSuccess(employeeDetails._id);
      setIsLoading(false);
      toast.success('Booking cancelled successfully!');
    } catch (error) {
      console.error('Error cancelling booking:', error);
      // onCancelFailure(); // Removed onCancelFailure since it's not passed as a prop
      setIsLoading(false);
      toast.error('Failed to cancel booking. Please try again.');
    } finally {
      setCancelButtonText('Cancel Booking');
    }
  };

  return (
    <div className="cancel-booking-page">
      <div className="modal-header">
        <h2>Cancel Booking</h2>
      </div>
      <div className="modal-body">
        {activeTab === 'Rishabh Employees' ? (
          <>
            <p><strong>Employee Code:</strong> {employeeDetails.employeeCode}</p>
            <p><strong>Employee Name:</strong> {employeeDetails.employeeName}</p>
            <p><strong>Department:</strong> {employeeDetails.department}</p>
            <p><strong>Meal Type:</strong> {employeeDetails.mealType}</p>
            <p><strong>Total Meals Booked:</strong> {employeeDetails.totalMealsBooked}</p>
            <p><strong>Meal Dates:</strong> {employeeDetails.mealDates.length > 1 ? `${employeeDetails.mealDates[0]} - ${employeeDetails.mealDates[employeeDetails.mealDates.length - 1]}` : employeeDetails.mealDates[0]}</p>
          </>
        ) : (
          <>
            <p><strong>Category:</strong> {employeeDetails.category}</p>
            <p><strong>Booking Dates:</strong> {employeeDetails.bookingDates.length > 1 ? `${employeeDetails.bookingDates[0]} - ${employeeDetails.bookingDates[employeeDetails.bookingDates.length - 1]}` : employeeDetails.bookingDates[0]}</p>
            <p><strong>Count:</strong> {employeeDetails.count}</p>
            <p><strong>Notes:</strong> {employeeDetails.notes}</p>
          </>
        )}
      </div>
      <div className="modal-footer">
        <button className="btn btn-danger" onClick={handleCancelBooking} disabled={isLoading}>
          {cancelButtonText}
        </button>
        <button className="btn btn-secondary" onClick={onCancel} disabled={isLoading}>Close</button>
      </div>
    </div>
  );
};

export default CancelBookingPage;
