import { EmployeeBooking, OtherBooking } from '../models/Booking.js';
import moment from 'moment';
import transporter from '../config/emailConfig.js';

// Function to send email
const sendEmail = async (to, subject, text) => {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      text,
    });
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

export const createBooking = async (req, res) => {
  try {
    const { category, bookings, mealType, bookingDates, count, notes } = req.body;

    let bookingDetails;
    let emailsToSend = [];

    if (category === 'Employees') {
      const employeeBookings = bookings.map(booking => ({
        employeeCode: booking.employeeCode,
        employeeName: booking.employeeName,
        department: booking.department,
        mealType: mealType,
        totalMealsBooked: booking.totalMealsBooked,
        mealDates: booking.mealDates.map(date => moment(date).format('DD/MM/YYYY')),
        email: booking.email
      }));

      const newBookings = await EmployeeBooking.insertMany(employeeBookings);

      bookingDetails = newBookings.map(booking => 
        `Employee Name: ${booking.employeeName}, Department: ${booking.department}, Meal Type: ${booking.mealType}, Dates: ${booking.mealDates.join(', ')}`
      ).join('\n');

      // Prepare emails for each booking
      newBookings.forEach(booking => {
        const emailText = `Dear ${booking.employeeName},\n\nYour booking has been created successfully.\n\nDetails:\nDepartment: ${booking.department}\nMeal Type: ${booking.mealType}\nDates: ${booking.mealDates.join(', ')}\n\nBest regards,\nBookMyMeal Team`;
        emailsToSend.push(sendEmail(booking.email, 'Booking Confirmation', emailText));
      });

      await Promise.all(emailsToSend);

      res.status(201).json({
        status: 'success',
        data: {
          bookings: newBookings,
        },
      });
    } else {
      const formattedBookingDates = bookingDates.map(date => moment(date).format('DD/MM/YYYY'));

      const newBooking = new OtherBooking({
        category,
        mealType,
        bookingDates: formattedBookingDates,
        count,
        notes,
      });

      await newBooking.save();

      bookingDetails = `Category: ${category}, Meal Type: ${mealType}, Dates: ${formattedBookingDates.join(', ')}, Count: ${count}, Notes: ${notes}`;

      res.status(201).json({
        status: 'success',
        data: {
          booking: newBooking,
        },
      });
    }
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
};

export const getBookings = async (req, res) => {
  try {
    const employeeBookings = await EmployeeBooking.find({ isCancelled: false });
    const otherBookings = await OtherBooking.find({ isCancelled: false });

    res.status(200).json({
      status: 'success',
      data: {
        employeeBookings,
        otherBookings,
      },
    });
  } catch (err) {
    res.status(500).json({
      status: 'fail',
      message: err.message,
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const { id, category } = req.body;

    let booking;
    if (category === 'Employees') {
      booking = await EmployeeBooking.findByIdAndUpdate(id, { isCancelled: true }, { new: true });
      const emailText = `Dear ${booking.employeeName},\n\nYour booking for ${booking.mealDates.join(', ')} has been cancelled.\n\nBest regards,\nBookMyMeal Team`;
      await sendEmail(booking.email, 'Booking Cancellation', emailText);
    } else {
      booking = await OtherBooking.findByIdAndUpdate(id, { isCancelled: true }, { new: true });
    }

    res.status(200).json({
      status: 'success',
      message: 'Booking cancelled successfully',
    });
  } catch (err) {
    res.status(500).json({
      status: 'fail',
      message: err.message,
    });
  }
};
