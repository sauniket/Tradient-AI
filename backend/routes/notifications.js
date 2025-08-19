const express = require('express');
const mongoose = require('mongoose');
const { auth } = require('../middleware/auth');
const Notification = require('../models/Notification');
const User = require('../models/User');

const router = express.Router();
const dbOn = () => mongoose.connection.readyState === 1;

// ✅ Get all notifications
router.get('/', auth, async (req, res) => {
  try {
    let notifications = [];

    if (Notification && dbOn()) {
      notifications = await Notification.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .lean();
    } else {
      const user = await User.findById(req.user._id).lean();
      notifications = user?.preferences?.notifications?.offlineList || [];
    }

    res.json({ success: true, data: notifications });
  } catch (err) {
    console.error('Error fetching notifications:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ✅ Create notification
router.post('/', auth, async (req, res) => {
  try {
    const { title, message, type, meta } = req.body;
    let notification;

    if (Notification && dbOn()) {
      notification = await Notification.create({ userId: req.user._id, title, message, type, meta });
    } else {
      const user = await User.findById(req.user._id);
      user.preferences = user.preferences || {};
      user.preferences.notifications = user.preferences.notifications || {};
      user.preferences.notifications.offlineList = user.preferences.notifications.offlineList || [];

      notification = {
        _id: new mongoose.Types.ObjectId(),
        title,
        message,
        type,
        meta,
        read: false,
        createdAt: new Date()
      };
      user.preferences.notifications.offlineList.unshift(notification);
      await user.save();
    }

    res.json({ success: true, data: notification });
  } catch (err) {
    console.error('Error creating notification:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ✅ Mark as read
router.patch('/:id/read', auth, async (req, res) => {
  try {
    const { id } = req.params;
    let updatedNotification;

    if (Notification && dbOn()) {
      updatedNotification = await Notification.findOneAndUpdate(
        { _id: id, userId: req.user._id },
        { $set: { read: true } },
        { new: true }
      ).lean();
    } else {
      const user = await User.findById(req.user._id);
      const list = user?.preferences?.notifications?.offlineList || [];
      const notif = list.find(n => n._id.toString() === id);
      if (notif) notif.read = true;
      updatedNotification = notif;
      await user.save();
    }

    res.json({ success: true, data: updatedNotification });
  } catch (err) {
    console.error('Error marking notification as read:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ✅ Delete
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;

    if (Notification && dbOn()) {
      await Notification.deleteOne({ _id: id, userId: req.user._id });
    } else {
      const user = await User.findById(req.user._id);
      const list = user?.preferences?.notifications?.offlineList || [];
      user.preferences.notifications.offlineList = list.filter(n => n._id.toString() !== id);
      await user.save();
    }

    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) {
    console.error('Error deleting notification:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
