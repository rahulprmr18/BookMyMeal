import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Spinner } from 'react-bootstrap';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';
import { toast } from 'react-hot-toast';

const DisableDateModal = ({ onClose, onAdd }) => {
  const [date, setDate] = useState(null);
  const [reason, setReason] = useState('');
  const [dateError, setDateError] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [disabledDates, setDisabledDates] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDisabledDates = async () => {
      try {
        const response = await axios.get('http://localhost:8000/api/disabledbooking/getdisableddates');
        setDisabledDates(response.data.data.disabledBookings.map(booking => booking.date));
      } catch (error) {
        console.error('Error fetching disabled dates:', error);
      }
    };

    fetchDisabledDates();
  }, []);

  const isWeekday = (date) => {
    const day = date.getDay();
    return day !== 0 && day !== 6;
  };

  const isDisabledDate = (date) => {
    const formattedDate = date.toLocaleDateString('en-GB');
    return disabledDates.includes(formattedDate);
  };

  const today = new Date();

  const handleAddDate = async () => {
    let valid = true;

    if (!date) {
      setDateError('Please select a date.');
      valid = false;
    } else {
      setDateError('');
    }

    if (!reason) {
      setReasonError('Please provide a reason.');
      valid = false;
    } else {
      setReasonError('');
    }

    if (valid) {
      setLoading(true);
      try {
        const formattedDate = date.toLocaleDateString('en-GB');
        await axios.post('http://localhost:8000/api/disabledbooking/disabledate', { date: formattedDate, reason });
        onAdd({ date: formattedDate, reason });
        //toast.success('Date added successfully');
        setLoading(false);
        onClose();
      } catch (error) {
        console.error('Error adding disabled date:', error);
        toast.error(`Error adding disabled date: ${error.response?.data?.message || error.message}`);
        setLoading(false);
      }
    }
  };

  return (
    <>
      <Modal.Header closeButton>
        <Modal.Title>Add Disabled Date</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group controlId="formDate">
            <Form.Label>Date</Form.Label>
            <DatePicker
              selected={date}
              onChange={(date) => setDate(date)}
              dateFormat="dd/MM/yyyy"
              className="form-control"
              placeholderText="Select date"
              minDate={today}
              filterDate={isWeekday}
              excludeDates={disabledDates.map(date => new Date(date.split('/').reverse().join('-')))}
              required
            />
            {dateError && <Form.Text className="text-danger">{dateError}</Form.Text>}
          </Form.Group>
          <Form.Group controlId="formReason">
            <Form.Label>Reason</Form.Label>
            <Form.Control
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
            {reasonError && <Form.Text className="text-danger">{reasonError}</Form.Text>}
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onClose} disabled={loading}>
          Close
        </Button>
        <Button variant="primary" onClick={handleAddDate} disabled={loading}>
          {loading ? <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" /> : 'Add Date'}
        </Button>
      </Modal.Footer>
    </>
  );
};

export default DisableDateModal;
