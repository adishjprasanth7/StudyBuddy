import express from 'express';
import Material from '../models/Material.js';
import { localUpload } from '../utils/localUpload.js';
import { cloudinary } from '../utils/cloudinary.js';
import { protect } from '../middleware/auth.js';
import fs from 'fs';
import path from 'path';

const router = express.Router();

router.route('/')
  .get(protect, async (req, res) => {
    try {
      const materials = await Material.find({ user: req.user.id }).sort({ createdAt: -1 });
      res.json(materials);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  })
  .post(protect, localUpload.single('file'), async (req, res) => {
    try {
      const { title, description } = req.body;
      let fileUrl = '';
      let cloudinaryId = '';
      let fileType = '';

      if (req.file) {
        fileUrl = `http://localhost:5000/uploads/${req.file.filename}`;
        fileType = req.file.mimetype;
      }

      const newMaterial = new Material({
        user: req.user.id,
        title,
        description,
        fileUrl,
        cloudinaryId,
        fileType,
      });

      const savedMaterial = await newMaterial.save();
      res.status(201).json(savedMaterial);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

router.route('/:id')
  .delete(protect, async (req, res) => {
    try {
      const material = await Material.findById(req.params.id);
      if (!material) {
        return res.status(404).json({ error: 'Material not found' });
      }

      if (material.user.toString() !== req.user.id) {
        return res.status(401).json({ error: 'User not authorized' });
      }

      // Delete from Cloudinary (for old files)
      if (material.cloudinaryId) {
        await cloudinary.uploader.destroy(material.cloudinaryId);
      }
      
      // Delete local file
      if (material.fileUrl && material.fileUrl.includes('/uploads/')) {
        const filename = material.fileUrl.split('/').pop();
        fs.unlink(path.join('uploads', filename), (err) => {
          if (err) console.error('Failed to delete local file:', err);
        });
      }

      await Material.findByIdAndDelete(req.params.id);
      res.json({ message: 'Material deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

export default router;
