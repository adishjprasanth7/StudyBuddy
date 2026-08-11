import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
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
