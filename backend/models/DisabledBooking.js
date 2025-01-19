import mongoose from 'mongoose';

const disabledBookingSchema = new mongoose.Schema({
  date: {
    type: String,
    required: [true, 'A disabled booking must have a date'],
  },
  reason: {
    type: String,
    required: [true, 'A disabled booking must have a reason'],
  },
});

const DisabledBooking = mongoose.model('DisabledBooking', disabledBookingSchema);

export default DisabledBooking;
