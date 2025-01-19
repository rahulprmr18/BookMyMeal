import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from '@mui/material';
import { useLoginUserMutation } from '../../services/userAuthApi';
import { getToken, storeToken } from '../../services/LocalStorageService';
import { useDispatch } from 'react-redux';
import { setUserToken } from '../../features/authSlice';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { toast as hotToast } from 'react-hot-toast';

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState({ status: false, msg: "", type: "" });
  const [isSigningIn, setIsSigningIn] = useState(false);
  const navigate = useNavigate();
  const [loginUser] = useLoginUserMutation();
  const dispatch = useDispatch();

  const handleEmailChange = (event) => {
    setEmail(event.target.value);
  };

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleRememberMeChange = () => {
    setRememberMe(!rememberMe);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (email && password) {
      setIsSigningIn(true);
      const actualData = { email, password };
      try {
        const res = await loginUser(actualData);
        if (res.data.status === "success") {
          storeToken(res.data.token);
          dispatch(setUserToken({ token: res.data.token }));
          if (rememberMe) {
            localStorage.setItem("savedCredentials", JSON.stringify({ email, password }));
          } else {
            localStorage.removeItem("savedCredentials");
          }
          setTimeout(() => {
            setIsSigningIn(false);
            hotToast.success("Login successfully");
            navigate("/home");
          }, 2000);
        } else {
          setIsSigningIn(false);
          setError({ status: true, msg: res.data.message, type: "error" });
          toast.error(res.data.message);
        }
      } catch (error) {
        setIsSigningIn(false);
        setError({ status: true, msg: "Unable to login", type: "error" });
        toast.error("Unable to login");
      }
    } else {
      setError({ status: true, msg: "All Fields are Required", type: "error" });
    }
  };

  useEffect(() => {
    const token = getToken("token");
    if (token) {
      dispatch(setUserToken({ token }));
    }
    const savedCredentials = JSON.parse(localStorage.getItem("savedCredentials"));
    if (savedCredentials && savedCredentials.email && savedCredentials.password) {
      setEmail(savedCredentials.email);
      setPassword(savedCredentials.password);
      setRememberMe(true);
    }
  }, [dispatch]);

  const handleForgotPasswordClick = () => {
    navigate("/forgotpassword");
  };

  return (
    <section className="login-content" style={{ overflow: "hidden" }}>
      <style>
        {`
          body {
            background-color: #FFF;
            margin: 0px auto 0 auto;
            width: 100%;
          }
        `}
      </style>
      <div className="login-content-lt"></div>
      <div className="login-content-rt">
        <div className="login-box">
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="logo-wrapper">
              <img src="images/logo.svg" alt="Rishabh Software" />
              <span>Meal Facility</span>
            </div>
            <h3 className="login-head">Sign in to your account</h3>
            <div className="form-group">
              <label className="control-label" htmlFor="email">Email</label>
              <div className="input-addon">
                <input
                  id="email"
                  name="email"
                  className="form-control"
                  type="text"
                  placeholder="john.doe@example.com"
                  value={email}
                  onChange={handleEmailChange}
                  autoFocus
                  autoComplete="email"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="control-label" htmlFor="password">Password</label>
              <div className="input-addon">
                <input
                  id="password"
                  name="password"
                  className="form-control"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={handlePasswordChange}
                  autoComplete="current-password"
                />
                <span
                  className={`field-icon toggle-password ${
                    showPassword ? "icon-eye-open" : "icon-eye-close"
                  }`}
                  onClick={togglePasswordVisibility}
                ></span>
              </div>
            </div>

            <div className="d-flex align-items-center justify-content-between">
              <div className="form-group mb-0">
                <label className="custom-checkbox mb-0" htmlFor="rememberMeCheckbox" onClick={handleRememberMeChange}>
                  <input
                    id="rememberMeCheckbox"
                    className="checkbox__input"
                    type="checkbox"
                    checked={rememberMe}
                    onChange={() => {}}
                  />
                  <span className={`checkbox__checkmark ${rememberMe ? 'checked' : ''}`}></span>
                  <span className="checkbox__title">Remember Me</span>
                </label>
              </div>
              <div className="form-group mb-0">
                <div className="utility">
                  <p>
                    <a
                      href="#"
                      className="form-link"
                      onClick={handleForgotPasswordClick}
                    >
                      Forgot Password?
                    </a>
                  </p>
                </div>
              </div>
            </div>

            <div className="form-group btn-container">
              <button className="btn btn-xl btn-primary" disabled={isSigningIn}>
                {isSigningIn ? "Signing in..." : "Sign in"}
              </button>
            </div>
            {error.status && <Alert severity={error.type}>{error.msg}</Alert>}
          </form>
        </div>
      </div>
    </section>
  );
};

export default Login;
