import express from 'express';
import Goal from '../models/Goal.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, async (req, res) => {
    try {
      const goals = await Goal.find({ user: req.user.id }).sort({ createdAt: -1 });
      res.json(goals);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  })
  .post(protect, async (req, res) => {
    try {
      const newGoal = new Goal({ ...req.body, user: req.user.id });
      const savedGoal = await newGoal.save();
      res.status(201).json(savedGoal);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

router.route('/:id')
  .put(protect, async (req, res) => {
    try {
      const goal = await Goal.findById(req.params.id);
      if (!goal) return res.status(404).json({ error: 'Goal not found' });
      if (goal.user.toString() !== req.user.id) return res.status(401).json({ error: 'User not authorized' });
      
      const updatedGoal = await Goal.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json(updatedGoal);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  })
  .delete(protect, async (req, res) => {
    try {
      const goal = await Goal.findById(req.params.id);
      if (!goal) return res.status(404).json({ error: 'Goal not found' });
      if (goal.user.toString() !== req.user.id) return res.status(401).json({ error: 'User not authorized' });
      
      await Goal.findByIdAndDelete(req.params.id);
      res.json({ message: 'Goal deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

export default router;
