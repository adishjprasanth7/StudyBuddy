import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  fileUrl: {
    type: String,
    required: true,
  },
  fileType: {
    type: String,
  },
  cloudinaryId: {
    type: String,
  }
}, { timestamps: true });

export default mongoose.model('Material', materialSchema);
