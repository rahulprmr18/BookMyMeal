import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import cors from 'cors';
import connectDB from './config/connectdb.js';
import userRoutes from './routes/userRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import disabledBookingRoutes from './routes/disabledBookingRoutes.js'; // Import disabled booking routes

const app = express();
const port = process.env.PORT || 8000;

// CORS Policy
app.use(cors());

// Database Connection
connectDB(process.env.DATABASE_URL, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

// JSON
app.use(express.json());

// Load Routes
app.use("/api/user", userRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/disabledbooking', disabledBookingRoutes); 

// On Vercel the app runs as a serverless function (see api/index.js); locally it listens on a port.
if (!process.env.VERCEL) {
  app.listen(port, () => {
    console.log(`Server listening at http://localhost:${port}`);
  });
}

export default app;
