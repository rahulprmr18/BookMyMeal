import React, { useState, useEffect } from 'react';
import Navbar from '../../component/Navbar';
import Footer from '../../component/Footer';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import axios from 'axios';
import AddBookingModal from '../Bookings/AddBookingModal';
import { useNavigate } from 'react-router-dom'; // For navigation

const localizer = momentLocalizer(moment);

const CalendarPage = () => {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [events, setEvents] = useState([]);
    const [lunchData, setLunchData] = useState({ employees: 0, nonEmployees: 0, custom: 0 });
    const [dinnerData, setDinnerData] = useState({ employees: 0, nonEmployees: 0, custom: 0 });
    const [view, setView] = useState('Lunch');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [preselectedCategory, setPreselectedCategory] = useState('Employees');
    const navigate = useNavigate(); // For navigation

    const fetchBookingData = async () => {
        try {
            const response = await axios.get('http://localhost:8000/api/booking/getbookings');
            const bookings = response.data.data;
            updateEvents(bookings);
            updateCounts(selectedDate, bookings);
        } catch (error) {
            console.error('Error fetching booking data:', error);
        }
    };

    const updateEvents = (bookings) => {
        const allEvents = [];

        const eventCounts = {};

        const incrementEventCount = (date, type, category, count) => {
            const key = `${date}-${category}`;
            if (!eventCounts[key]) {
                eventCounts[key] = { date: new Date(date), lunch: 0, dinner: 0, category };
            }
            if (type === 'Lunch') {
                eventCounts[key].lunch += count;
            } else if (type === 'Dinner') {
                eventCounts[key].dinner += count;
            }
        };

        bookings.employeeBookings.forEach(booking => {
            booking.mealDates.forEach(date => {
                const formattedDate = moment(date, 'DD/MM/YYYY').format('YYYY-MM-DD');
                incrementEventCount(formattedDate, booking.mealType, 'Employees', 1);
            });
        });

        bookings.otherBookings.forEach(booking => {
            booking.bookingDates.forEach(date => {
                const formattedDate = moment(date, 'DD/MM/YYYY').format('YYYY-MM-DD');
                const category = booking.category === 'Non Employees' ? 'Non Employees' : 'Custom Booking';
                incrementEventCount(formattedDate, booking.mealType, category, booking.count);
            });
        });

        Object.values(eventCounts).forEach(event => {
            let color;
            switch (event.category) {
                case 'Employees':
                    color = '#7a58bf';
                    break;
                case 'Non Employees':
                    color = '#E2553E';
                    break;
                case 'Custom Booking':
                    color = '#6FCB1F';
                    break;
                default:
                    color = '#000';
                    break;
            }

            allEvents.push({
                start: event.date,
                end: event.date,
                title: `${event.category} - Lunch: ${event.lunch}, Dinner: ${event.dinner}`,
                color: color
            });
        });

        setEvents(allEvents);
    };

    const updateCounts = (date, bookings) => {
        const lunchDataTemp = { employees: 0, nonEmployees: 0, custom: 0 };
        const dinnerDataTemp = { employees: 0, nonEmployees: 0, custom: 0 };

        bookings.employeeBookings.forEach(booking => {
            booking.mealDates.forEach(mealDate => {
                const eventDate = moment(mealDate, 'DD/MM/YYYY').toDate();
                if (moment(date).isSame(eventDate, 'day')) {
                    if (booking.mealType === 'Lunch') {
                        lunchDataTemp.employees += 1;
                    } else if (booking.mealType === 'Dinner') {
                        dinnerDataTemp.employees += 1;
                    }
                }
            });
        });

        bookings.otherBookings.forEach(booking => {
            booking.bookingDates.forEach(mealDate => {
                const eventDate = moment(mealDate, 'DD/MM/YYYY').toDate();
                if (moment(date).isSame(eventDate, 'day')) {
                    if (booking.mealType === 'Lunch') {
                        if (booking.category === 'Non Employees') {
                            lunchDataTemp.nonEmployees += booking.count;
                        } else if (booking.category === 'Custom Booking') {
                            lunchDataTemp.custom += booking.count;
                        }
                    } else if (booking.mealType === 'Dinner') {
                        if (booking.category === 'Non Employees') {
                            dinnerDataTemp.nonEmployees += booking.count;
                        } else if (booking.category === 'Custom Booking') {
                            dinnerDataTemp.custom += booking.count;
                        }
                    }
                }
            });
        });

        setLunchData(lunchDataTemp);
        setDinnerData(dinnerDataTemp);
    };

    const handleCalendarDateSelect = ({ start }) => {
        const selectedDate = new Date(start);
        setSelectedDate(selectedDate);
        fetchBookingData(selectedDate);
    };

    const handleLunchClick = () => {
        setView('Lunch');
    };

    const handleDinnerClick = () => {
        setView('Dinner');
    };

    const openModalWithCategory = (category) => {
        setPreselectedCategory(category);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    useEffect(() => {
        fetchBookingData(selectedDate);
    }, [selectedDate]);

    return (
        <div className="container-fluid">
            <Navbar />
            <div className="calendar-wrapper">
                <div className="container">
                    <h3 className="main-title">Calendar</h3>
                    <div className="row">
                        <div className="col-lg-9">
                            <div style={{ height: '80vh', width: '100%' }}>
                                <Calendar
                                    localizer={localizer}
                                    events={events}
                                    defaultView="month"
                                    selectable
                                    onSelectSlot={handleCalendarDateSelect}
                                    eventPropGetter={(event) => ({
                                        style: {
                                            backgroundColor: event.color,
                                        },
                                    })}
                                />
                            </div>
                        </div>
                        <div className="col-lg-3">
                            <div className="tile">
                                <h3 className="tile-title">
                                    {selectedDate.toLocaleDateString('en-US', {
                                        weekday: 'long',
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric'
                                    })}
                                </h3>
                                <div style={{ display: 'flex', justifyContent: 'space-around', marginBottom: '10px' }}>
                                    <button className="btn btn-primary" onClick={handleLunchClick}>Lunch</button>
                                    <button className="btn btn-primary" onClick={handleDinnerClick}>Dinner</button>
                                </div>
                                <div className="booking-wrapper">
                                    <div className="booking-block">
                                        <h5>Bookings</h5>
                                        <a href="#" onClick={() => navigate('/bookinglist')} aria-label="Add Employees"><img src="images/add-btn-1.svg" alt="Add" /></a>
                                    </div>
                                    <div className="booking-block employees">
                                        <div className="booking-block-lt">
                                            <div className="icon-block"><i className="icon-employees"></i></div>
                                            <div className="info-block">
                                                <h5>Employees</h5>
                                                <h3>{view === 'Lunch' ? lunchData.employees : dinnerData.employees}</h3>
                                            </div>
                                        </div>
                                        <a href="#" onClick={() => openModalWithCategory('Employees')} aria-label="Add Employees"><img src="images/add-btn-2.svg" alt="Add" /></a>
                                    </div>
                                    <div className="booking-block non-employees">
                                        <div className="booking-block-lt">
                                            <div className="icon-block"><i className="icon-employees"></i></div>
                                            <div className="info-block">
                                                <h5>Non Employees</h5>
                                                <h3>{view === 'Lunch' ? lunchData.nonEmployees : dinnerData.nonEmployees}</h3>
                                            </div>
                                        </div>
                                        <a href="#" onClick={() => openModalWithCategory('Non Employees')} aria-label="Add Employees"><img src="images/add-btn-2.svg" alt="Add" /></a>
                                    </div>
                                    <div className="booking-block buffer">
                                        <div className="booking-block-lt">
                                            <div className="icon-block"><i className="icon-buffer"></i></div>
                                            <div className="info-block">
                                                <h5>Custom Booking</h5>
                                                <h3>{view === 'Lunch' ? lunchData.custom : dinnerData.custom}</h3>
                                            </div>
                                        </div>
                                        <a href="#" onClick={() => openModalWithCategory('Custom Booking')} aria-label="Add Custom "><img src="images/add-btn-2.svg" alt="Add" /></a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <Footer />
            <AddBookingModal
                isOpen={isModalOpen}
                toggleModal={closeModal}
                preselectedCategory={preselectedCategory}
                fetchBookings={fetchBookingData}
            />
        </div>
    );
}

export default CalendarPage;
