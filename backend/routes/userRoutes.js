import express from 'express';
import UserController from '../controllers/userController.js';
import checkUserAuth from '../middlewares/auth-middleware.js';

const router = express.Router();

router.post('/register', UserController.userRegistration);
router.post('/login', UserController.userLogin);
router.post('/send-reset-password-email', UserController.sendUserPasswordResetEmail);
router.post('/reset-password/:id/:token', UserController.userPasswordReset);
router.post('/changepassword', checkUserAuth, UserController.changeUserPassword);
router.get('/loggeduser', checkUserAuth, UserController.loggedUser);
router.post('/create', UserController.createUser);
router.get('/getallusers', UserController.getAllUsers);
router.delete('/delete/:id', UserController.softDeleteUser);
router.put('/update/:id', UserController.updateUser);
router.get('/checkexists', UserController.checkUserExists);

export default router;
