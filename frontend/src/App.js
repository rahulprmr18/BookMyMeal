import React from "react";
import { Routes, Route } from "react-router-dom";
import Login from "./pages/Auth/Login";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ResetPassword from "./pages/Auth/ResetPassword";
import Home from "./pages/Calender/Home";
import BookingList from "./pages/Bookings/BookingList";
import CalendarPage from "./pages/Calender/CalendarPage";
import CreateUser from "./pages/Users/CreateUser";
import DisabledDatesList from "./pages/DisableDate/DisabledDatesList";
import Error from "./Error";
import ProtectedRoute from "./ProtectedRoute";

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgotpassword" element={<ForgotPassword />} />
        <Route path="/api/user/reset-password/:id/:token" element={<ResetPassword />} />
        <Route path="/home" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
        <Route path="/bookinglist" element={
          <ProtectedRoute>
            <BookingList />
          </ProtectedRoute>
        } />
        <Route path="/calendar" element={
          <ProtectedRoute>
            <CalendarPage />
          </ProtectedRoute>
        } />
        <Route path="/createUser" element={
          <ProtectedRoute>
            <CreateUser />
          </ProtectedRoute>
        } />
        <Route path="/disableDate" element={
          <ProtectedRoute>
            <DisabledDatesList />
          </ProtectedRoute>
        } />
        <Route path="*" element={<Error />} />
      </Routes>
    </div>
  );
}

export default App;
