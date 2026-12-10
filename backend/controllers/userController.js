import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import transporter from '../config/emailConfig.js';
import UserModel from '../models/User.js';
import CreateUser from '../models/createUser.js';  // Correct import
import mongoose from 'mongoose';

class UserController {
  static userRegistration = async (req, res) => {
    const { name, email, password, password_confirmation, tc } = req.body;
    const user = await UserModel.findOne({ email: email });
    if (user) {
      res.send({ "status": "failed", "message": "Email already exists" });
    } else {
      if (name && email && password && password_confirmation && tc) {
        if (password === password_confirmation) {
          try {
            const salt = await bcrypt.genSalt(10);
            const hashPassword = await bcrypt.hash(password, salt);
            const doc = new UserModel({
              name: name,
              email: email,
              password: hashPassword,
              tc: tc
            });
            await doc.save();
            const saved_user = await UserModel.findOne({ email: email });
            const token = jwt.sign({ userID: saved_user._id }, process.env.JWT_SECRET_KEY, { expiresIn: '5d' });
            
            // Send registration email
            const mailOptions = {
              from: process.env.EMAIL_FROM,
              to: email,
              subject: 'Registration Successful',
              html: `
                <p>Dear ${name},</p>
                <p>Your registration with Meal Facility was successful.</p>
                <p>Welcome aboard!</p>
                <p>Regards,</p>
                <p>The Meal Facility Team</p>
              `
            };

            transporter.sendMail(mailOptions, (error, info) => {
              if (error) {
                console.log(error);
                res.status(500).send({ "status": "failed", "message": "Unable to send email" });
              } else {
                console.log('Registration email sent: ' + info.response);
                res.status(201).send({ "status": "success", "message": "Registration Success", "token": token });
              }
            });
          } catch (error) {
            console.log(error);
            res.send({ "status": "failed", "message": "Unable to Register" });
          }
        } else {
          res.send({ "status": "failed", "message": "Password and Confirm Password doesn't match" });
        }
      } else {
        res.send({ "status": "failed", "message": "All fields are required" });
      }
    }
  }

  static userLogin = async (req, res) => {
    try {
      const { email, password } = req.body;
      if (email && password) {
        const user = await UserModel.findOne({ email: email });
        if (user != null) {
          const isMatch = await bcrypt.compare(password, user.password);
          if ((user.email === email) && isMatch) {
            const token = jwt.sign({ userID: user._id }, process.env.JWT_SECRET_KEY, { expiresIn: '5d' });
            res.send({ "status": "success", "message": "Login Success", "token": token });
          } else {
            res.send({ "status": "failed", "message": "Email or Password is not Valid" });
          }
        } else {
          res.send({ "status": "failed", "message": "You are not a Registered User" });
        }
      } else {
        res.send({ "status": "failed", "message": "All Fields are Required" });
      }
    } catch (error) {
      console.log(error);
      res.send({ "status": "failed", "message": "Unable to Login" });
    }
  }

  static changeUserPassword = async (req, res) => {
    const { oldPassword, newPassword, confirmPassword } = req.body;
    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({ "status": "failed", "message": "All Fields are Required" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ "status": "failed", "message": "New Passwords do not match" });
    }

    try {
      const user = await UserModel.findById(req.user._id);
      const isPasswordMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isPasswordMatch) {
        return res.status(400).json({ "status": "failed", "message": "Old Password is incorrect" });
      }

      const salt = await bcrypt.genSalt(10);
      const hashPassword = await bcrypt.hash(newPassword, salt);
      user.password = hashPassword;
      await user.save();
      res.status(200).json({ "status": "success", "message": "Password changed successfully" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ "status": "failed", "message": "Unable to change password" });
    }
  }

  static loggedUser = async (req, res) => {
    res.send({ "user": req.user });
  }

  static sendUserPasswordResetEmail = async (req, res) => {
    const { email } = req.body;
    if (email) {
      try {
        const user = await UserModel.findOne({ email: email });
        if (user) {
          const secret = user._id + process.env.JWT_SECRET_KEY;
          const token = jwt.sign({ userID: user._id }, secret, { expiresIn: '30m' });
          const link = `${process.env.FRONTEND_URL || "http://localhost:3000"}/api/user/reset-password/${user._id}/${token}`;
          console.log(link);
          // Send Email
          let info = await transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: user.email,
            subject: "Meal Facility - Password Reset Link",
            html: `
              <p>Dear ${user.name},</p>
              <p>We received a request to reset your password for your Meal Facility account. Click the link below to reset your password:</p>
              <p><a href="${link}">Reset Your Password</a></p>
              <p>If you did not request a password reset, please ignore this email or contact support if you have questions.</p>
              <p>Thanks,</p>
              <p>The Meal Facility Team</p>
            `
          });
          res.send({ "status": "success", "message": "Password Reset Email Sent... Please Check Your Email" });
        } else {
          res.status(404).send({ "status": "failed", "message": "Email doesn't exist" });
        }
      } catch (error) {
        console.error(error);
        res.status(500).send({ "status": "error", "message": "Internal server error" });
      }
    } else {
      res.status(400).send({ "status": "failed", "message": "Email Field is Required" });
    }
  }

  static userPasswordReset = async (req, res) => {
    const { password, password_confirmation } = req.body;
    const { id, token } = req.params;
    const user = await UserModel.findById(id);
    const new_secret = user._id + process.env.JWT_SECRET_KEY;
    try {
      jwt.verify(token, new_secret);
      if (password && password_confirmation) {
        if (password !== password_confirmation) {
          res.send({ "status": "failed", "message": "New Password and Confirm New Password doesn't match" });
        } else {
          const salt = await bcrypt.genSalt(10);
          const newHashPassword = await bcrypt.hash(password, salt);
          await UserModel.findByIdAndUpdate(user._id, { $set: { password: newHashPassword } });
          res.send({ "status": "success", "message": "Password Reset Successfully" });
        }
      } else {
        res.send({ "status": "failed", "message": "All Fields are Required" });
      }
    } catch (error) {
      console.log(error);
      res.send({ "status": "failed", "message":"Invalid Token" });
    }
  }

  // New createUser method
  static createUser = async (req, res) => {
    const { id, firstName, lastName, email, phone, department, category } = req.body;
  
    if (id && firstName && lastName && email && phone && department && category) {
      try {
        // Check if user with the same email or id already exists
        const existingUser = await CreateUser.findOne({ $or: [{ email }, { id }] });
        if (existingUser) {
          return res.status(400).json({ "status": "failed", "message": "User with the same email or id already exists" });
        }
  
        const newUser = new CreateUser({
          id,
          firstName,
          lastName,
          email,
          phone,
          department,
          category
        });
  
        // Generating a random password
        const randomPassword = Math.random().toString(36).slice(-8);
        
        // Saving the user
        await newUser.save();
  
        // Sending email with random password
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: email,
          subject: 'Welcome to Our Platform',
          text: `Hello ${firstName} ${lastName},\n\nYour account has been created successfully.\n\nYour temporary password is: ${randomPassword}\n\nPlease change your password after logging in for the first time.\n\nRegards,\nAdmin`
        };
  
        transporter.sendMail(mailOptions, (error, info) => {
          if (error) {
            console.log(error);
            res.status(500).send({ "status": "failed", "message": "Unable to send email" });
          } else {
            console.log('Email sent: ' + info.response);
            res.status(201).send({ "status": "success", "message": "User Created Successfully" });
          }
        });
      } catch (error) {
        console.log(error);
        res.status(500).send({ "status": "failed", "message": "Unable to Create User" });
      }
    } else {
      res.status(400).send({ "status": "failed", "message": "All fields are required" });
    }
  };
  
  static softDeleteUser = async (req, res) => {
    const userId = req.params.id;

    try {
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return res.status(400).send({ "status": "failed", "message": "Invalid user ID" });
      }

      const user = await CreateUser.findByIdAndUpdate(userId, { isDeleted: true }, { new: true });

      if (!user) {
        return res.status(404).send({ "status": "failed", "message": "User not found" });
      }

      res.status(200).send({ "status": "success", "message": "User soft deleted successfully" });
    } catch (error) {
      console.error(error);
      res.status(500).send({ "status": "failed", "message": "Unable to soft delete user" });
    }
  };

  static getAllUsers = async (req, res) => {
    try {
      const users = await CreateUser.find({ isDeleted: false }); 
      res.json(users);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Error fetching users' });
    }
  };

  static updateUser = async (req, res) => {
    const { id, firstName, lastName, email, phone, department, category } = req.body;
    const userId = req.params.id;

    if (id && firstName && lastName && email && phone && department && category) {
      try {
        const updatedUser = await CreateUser.findByIdAndUpdate(
          userId,
          { id, firstName, lastName, email, phone, department, category },
          { new: true, runValidators: true }
        );

        if (!updatedUser) {
          return res.status(404).send({ "status": "failed", "message": "User not found" });
        }

        res.status(200).send({ "status": "success", "message": "User updated successfully", updatedUser });
      } catch (error) {
        console.log(error);
        res.status(500).send({ "status": "failed", "message": "Unable to update user" });
      }
    } else {
      res.status(400).send({ "status": "failed", "message": "All fields are required" });
    }
  };

  static async checkUserExists(req, res) {
    const { email, id } = req.query;
    try {
      const user = await CreateUser.findOne({ $or: [{ email }, { id }] });
      if (user) {
        return res.json({ exists: true });
      }
      res.json({ exists: false });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  }
}

export default UserController;
