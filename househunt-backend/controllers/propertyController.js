const Property = require('../models/Property');

// @desc    Get all properties (approved only for public, all for admin)
// @route   GET /api/properties
// @access  Public (optional auth for admin to see all)
const getProperties = async (req, res) => {
  try {
    const { location, priceMin, priceMax, type } = req.query;
    let query = {};

    // Visibility rules:
    // - Public (no auth): only approved
    // - Logged-in user: approved + their own listings (any status)
    // - Admin: all
    const isAdmin = req.user && req.user.role === 'admin';
    if (!isAdmin) {
      if (req.user?._id) {
        query.$or = [{ status: 'approved' }, { owner: req.user._id }];
      } else {
        query.status = 'approved';
      }
    }

    if (location) {
      query.location = new RegExp(location, 'i');
    }
    if (type) {
      query.type = type;
    }
    if (priceMin || priceMax) {
      query.price = {};
      if (priceMin) query.price.$gte = Number(priceMin);
      if (priceMax) query.price.$lte = Number(priceMax);
    }

    const properties = await Property.find(query)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });

    res.json(properties);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Get single property
// @route   GET /api/properties/:id
// @access  Public
const getProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id).populate('owner', 'name email');

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    // Non-admin: can view approved properties, or their own property (any status)
    if (!req.user || req.user.role !== 'admin') {
      const isOwner = req.user?._id && property.owner?._id && property.owner._id.toString() === req.user._id.toString();
      if (property.status !== 'approved' && !isOwner) {
        return res.status(404).json({ message: 'Property not found' });
      }
    }

    res.json(property);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Create property
// @route   POST /api/properties
// @access  Private
const createProperty = async (req, res) => {
  try {
    const { title, description, price, location, type } = req.body;

    if (!title || !description || !price || !location || !type) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const property = await Property.create({
      title,
      description,
      price,
      location,
      type,
      owner: req.user._id
    });

    const populatedProperty = await Property.findById(property._id).populate('owner', 'name email');
    res.status(201).json(populatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Update property
// @route   PUT /api/properties/:id
// @access  Private (owner or admin)
const updateProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this property' });
    }

    const { title, description, price, location, type } = req.body;
    property.title = title || property.title;
    property.description = description || property.description;
    property.price = price !== undefined ? price : property.price;
    property.location = location || property.location;
    property.type = type || property.type;

    // If admin updates status
    if (req.user.role === 'admin' && req.body.status) {
      property.status = req.body.status;
    }

    await property.save();
    const updatedProperty = await Property.findById(property._id).populate('owner', 'name email');
    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Delete property
// @route   DELETE /api/properties/:id
// @access  Private (owner or admin)
const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    if (property.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this property' });
    }

    await property.deleteOne();
    res.json({ message: 'Property removed' });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

// @desc    Approve/Reject property (Admin only)
// @route   PUT /api/properties/:id/status
// @access  Private/Admin
const updatePropertyStatus = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Use approved or rejected' });
    }

    property.status = status;
    await property.save();
    const updatedProperty = await Property.findById(property._id).populate('owner', 'name email');
    res.json(updatedProperty);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Server Error' });
  }
};

module.exports = {
  getProperties,
  getProperty,
  createProperty,
  updateProperty,
  deleteProperty,
  updatePropertyStatus
};
