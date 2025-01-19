import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useResetPasswordMutation } from "../../services/userAuthApi";

const ResetPassword = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { id, token } = useParams();
  const [resetPassword, { }] = useResetPasswordMutation();

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);
  };

  const handleConfirmPasswordChange = (event) => {
    setConfirmPassword(event.target.value);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setTimeout(async () => { // Delay form submission for 2 seconds
      try {
        if (!password || !confirmPassword) {
          toast.error("Please enter both password and confirm password.");
          setIsLoading(false);
          return;
        }

        if (password !== confirmPassword) {
          toast.error("Passwords do not match.");
          setIsLoading(false);
          return;
        }

        const res = await resetPassword({ actualData: { password, password_confirmation: confirmPassword }, id, token });
        
        if (res.data.status === "success") {
          toast.success("Password reset successful!");
          setTimeout(() => {
            navigate("#");
          }, 3000);
        } else {
          toast.error(res.data.message);
        }
      } catch (error) {
        console.error("Error:", error);
        toast.error("Unable to reset password");
      }
      setIsLoading(false);
    }, 2000); // 2 seconds delay
  };

  return (
    <section className="login-content">
      <style>
        {`
          body {
            font-family: Arial, sans-serif;
            background-color: #f2f2f2;
            margin: 0;
            padding: 0;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
          }

          .login-box {
            background-color: #fff;
            border-radius: 10px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
            padding: 40px;
            width: 400px;
            text-align: center;
          }

          .logo-wrapper img {
            width: 100px;
            height: auto;
          }

          .login-head {
            margin-bottom: 20px;
            font-size: 24px;
            color: #333;
          }

          .form-group {
            margin-bottom: 20px;
            text-align: left;
          }

          .form-control {
            width: 100%;
            padding: 10px;
            border: 1px solid #ccc;
            border-radius: 5px;
          }

          .btn-container {
            text-align: center;
          }

          .btn {
            padding: 10px 20px;
            background-color: #007bff;
            color: #fff;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 16px;
            transition: background-color 0.3s;
          }

          .btn:hover {
            background-color: #0056b3;
          }

          .loader {
            display: inline-block;
            width: 24px;
            height: 24px;
            border: 2px solid #fff;
            border-radius: 50%;
            border-top-color: #007bff;
            animation: spin 1s ease-in-out infinite;
          }

          @keyframes spin {
            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>
      <div className="login-box">
        <div className="logo-wrapper">
          <img src="/images/logo.svg" alt="Rishabh Software" />
          <span>Meal Facility</span>
        </div>
        <h3 className="login-head">Reset Your Password</h3>
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="control-label">New Password</label>
            <input
              className="form-control"
              type="password"
              placeholder="Enter your new password"
              value={password}
              onChange={handlePasswordChange}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="control-label">Confirm New Password</label>
            <input
              className="form-control"
              type="password"
              placeholder="Confirm your new password"
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
            />
          </div>
          <div className="form-group btn-container">
            <button className="btn" type="submit" disabled={isLoading}>
              {isLoading ? <div className="loader"></div> : "Reset Password"}
            </button>
          </div>
        </form>
      </div>
      <ToastContainer />
    </section>
  );
};

export default ResetPassword;
