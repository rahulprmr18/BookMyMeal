import React, { useState } from "react";
import { useSendPasswordResetEmailMutation } from "../../services/userAuthApi";  // Adjust the import path as needed
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);
    const [sendPasswordResetEmail] = useSendPasswordResetEmailMutation();

    const handleEmailChange = (e) => {
        setEmail(e.target.value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); // Start loading
        try {
            const response = await sendPasswordResetEmail({ email });
            if (response.data.status === "success") {
                toast.success("Email sent successfully!"); // Show success toast
            } else {
                setMessage(response.data.message || "Unable to send reset password email");
                toast.error(response.data.message || "Unable to send reset password email"); // Show error toast
            }
        } catch (error) {
            console.error("Error:", error);
            setMessage("Unable to send reset password email");
            toast.error("Unable to send reset password email"); // Show error toast
        }
        setLoading(false); // Stop loading after operation completes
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
                        <h3 className="login-head">Forgot Password?</h3>
                        <p className="login-text">Enter the email below to continue.</p>
                        <div className="form-group">
                            <label className="control-label">Email</label>
                            <div className="input-addon">
                                <input
                                    className="form-control"
                                    type="text"
                                    placeholder="Robert@rishabhsoft.com"
                                    autoFocus
                                    value={email}
                                    onChange={handleEmailChange}
                                />
                                <div className="icon-after icon-green"><i className="icon-check"></i></div>
                            </div>
                        </div>

                        <div className="form-group btn-container">
                            <button type="submit" className="btn btn-xl btn-primary">
                                {loading ? 'Loading...' : 'Submit'}
                            </button>
                        </div>
                        {message && <p>{message}</p>}
                    </form>
                </div>
            </div>
            <ToastContainer />
        </section>
    );
};

export default ForgotPassword;
