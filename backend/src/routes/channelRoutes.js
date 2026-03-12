import express from 'express';
import {
  createChannel,
  getChannels,
  deleteChannel,
} from '../controllers/channelController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').post(createChannel);
router.route('/workspace/:workspaceId').get(getChannels);
router.route('/:id').delete(deleteChannel);

export default router;
