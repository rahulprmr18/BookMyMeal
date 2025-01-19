import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema({
  employeeCode: {
    type: String,
    required: true
  },
  employeeName: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  mealType: {
    type: String,
    required: true,
    enum: ['Lunch', 'Dinner']
  },
  totalMealsBooked: {
    type: Number,
    required: true
  },
  mealDates: [{
    type: String, // Store formatted dates as strings
    required: true
  }],
  isCancelled: {
    type: Boolean,
    default: false
  },
  email: {
    type: String,
    required: true // Ensure email is required
  }
}, { timestamps: true });

const EmployeeBooking = mongoose.model('EmployeeBooking', employeeSchema);

const otherBookingSchema = new mongoose.Schema({
  category: {
    type: String,
    required: true,
    enum: ['Non Employees', 'Custom Booking']
  },
  mealType: {
    type: String,
    required: true,
    enum: ['Lunch', 'Dinner']
  },
  bookingDates: [{
    type: String, // Store formatted dates as strings
    required: true
  }],
  count: {
    type: Number,
    required: true
  },
  notes: {
    type: String,
    default: ''
  },
  isCancelled: {
    type: Boolean,
    default: false
  },
}, { timestamps: true });

const OtherBooking = mongoose.model('OtherBooking', otherBookingSchema);

export { EmployeeBooking, OtherBooking };
