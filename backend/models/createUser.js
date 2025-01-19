import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  id: { type: String, required: true, trim: true },
  firstName: { type: String, required: true, trim: true },
  lastName: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ['employee', 'others'], trim: true },
  isDeleted: { type: Boolean, default: false } 
}, {
  timestamps: true
});

const CreateUser = mongoose.model('CreateUser', userSchema);

export default CreateUser;
