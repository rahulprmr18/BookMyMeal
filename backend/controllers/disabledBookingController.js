import DisabledBooking from '../models/DisabledBooking.js';
import moment from 'moment';
import { EmployeeBooking } from '../models/Booking.js';
import transporter from '../config/emailConfig.js';

export const createDisabledBooking = async (req, res) => {
  try {
    const { date, reason } = req.body;

    // Validate date format
    if (!moment(date, 'DD/MM/YYYY', true).isValid()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Invalid date format. Please use DD/MM/YYYY format.',
      });
    }

    const newBooking = new DisabledBooking({ date, reason });
    await newBooking.save();

    // Format the date for consistency
    const formattedDate = moment(date, 'DD/MM/YYYY').format('DD/MM/YYYY');

    // Find all employee bookings that include the disabled date
    const employeeBookings = await EmployeeBooking.find({ mealDates: formattedDate });

    // Remove the disabled date from each booking and collect affected emails
    const emailsToSend = employeeBookings.map(async (booking) => {
      booking.mealDates = booking.mealDates.filter(mealDate => mealDate !== formattedDate);
      await booking.save();

      const emailText = `Dear ${booking.employeeName},\n\nWe regret to inform you that your booking for ${formattedDate} has been disabled due to ${reason}.\n\nBest regards,\nBookMyMeal Team`;
      await transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to: booking.email,
        subject: 'Booking Disabled Notification',
        text: emailText,
      });
    });

    await Promise.all(emailsToSend);

    res.status(201).json({
      status: 'success',
      data: {
        booking: newBooking,
      },
    });
  } catch (err) {
    console.error('Error creating disabled booking:', err);
    res.status(400).json({
      status: 'fail',
      message: err.message,
    });
  }
};

export const getDisabledBookings = async (req, res) => {
  try {
    const disabledBookings = await DisabledBooking.find();
    res.status(200).json({
      status: 'success',
      data: {
        disabledBookings,
      },
    });
  } catch (err) {
    console.error('Error fetching disabled bookings:', err);
    res.status(500).json({
      status: 'fail',
      message: err.message,
    });
  }
};






