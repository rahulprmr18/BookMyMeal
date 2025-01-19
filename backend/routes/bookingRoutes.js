import express from 'express';
import { createBooking, getBookings, cancelBooking } from '../controllers/bookingController.js';

const router = express.Router();

router.post('/bookmeal', createBooking);
router.get('/getbookings', getBookings);
router.post('/cancelbooking', cancelBooking);

export default router;
