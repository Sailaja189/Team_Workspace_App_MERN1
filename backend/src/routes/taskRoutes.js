import express from 'express';
import {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').post(createTask);
router.route('/channel/:channelId').get(getTasks);
router.route('/:id').put(updateTask).delete(deleteTask);

export default router;
