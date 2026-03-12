import express from 'express';
import { getMessages, createMessage } from '../controllers/messageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').post(createMessage);
router.route('/channel/:channelId').get(getMessages);

export default router;
