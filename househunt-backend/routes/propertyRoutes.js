const express = require('express');
const router = express.Router();
const {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  updatePropertyStatus
} = require('../controllers/propertyController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/roleMiddleware');

router.route('/')
  .get(optionalAuth, getProperties)
  .post(protect, createProperty);

router.route('/:id')
  .get(optionalAuth, getProperty)
  .put(protect, updateProperty)
  .delete(protect, deleteProperty);

router.put('/:id/status', protect, adminOnly, updatePropertyStatus);

module.exports = router;
