import express from 'express';
import { createDisabledBooking, getDisabledBookings } from '../controllers/disabledBookingController.js';

const router = express.Router();

router.post('/disabledate', createDisabledBooking);
router.get('/getdisableddates', getDisabledBookings);

export default router;
