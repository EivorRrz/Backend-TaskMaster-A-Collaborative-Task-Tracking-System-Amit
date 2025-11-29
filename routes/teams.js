const express = require('express');
const { body, validationResult } = require('express-validator');
const Team = require('../models/Team');
const Task = require('../models/Task');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   POST /api/teams
// @desc    Create a new team
// @access  Private
router.post('/', [
  body('name').trim().notEmpty().withMessage('Team name is required'),
  body('description').optional().trim()
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { name, description } = req.body;

    // Check if team name already exists
    const existingTeam = await Team.findOne({ name });
    if (existingTeam) {
      return res.status(400).json({
        success: false,
        message: 'Team with this name already exists'
      });
    }

    const team = await Team.create({
      name,
      description,
      owner: req.user._id,
      members: [{
        user: req.user._id,
        role: 'admin'
      }]
    });

    await team.populate('owner', 'name email');
    await team.populate('members.user', 'name email');

    res.status(201).json({
      success: true,
      team
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/teams
// @desc    Get all teams user is part of
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const teams = await Team.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ]
    })
      .populate('owner', 'name email')
      .populate('members.user', 'name email');

    res.json({
      success: true,
      count: teams.length,
      teams
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/teams/:id
// @desc    Get a single team
// @access  Private
router.get('/:id', async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('members.user', 'name email');

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Check if user is member
    const isMember = team.owner.toString() === req.user._id.toString() ||
      team.members.some(m => m.user.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this team'
      });
    }

    res.json({
      success: true,
      team
    });
  } catch (error) {
    next(error);
  }
});

// @route   PUT /api/teams/:id
// @desc    Update a team
// @access  Private
router.put('/:id', [
  body('name').optional().trim().notEmpty().withMessage('Team name cannot be empty'),
  body('description').optional().trim()
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Only owner or admin can update
    const isOwner = team.owner.toString() === req.user._id.toString();
    const member = team.members.find(m => m.user.toString() === req.user._id.toString());
    const isAdmin = member && member.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this team'
      });
    }

    const updatedTeam = await Team.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('owner', 'name email')
      .populate('members.user', 'name email');

    res.json({
      success: true,
      team: updatedTeam
    });
  } catch (error) {
    next(error);
  }
});

// @route   POST /api/teams/:id/members
// @desc    Add a member to team
// @access  Private
router.post('/:id/members', [
  body('userId').isMongoId().withMessage('Invalid user ID'),
  body('role').optional().isIn(['member', 'admin']).withMessage('Invalid role')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Only owner or admin can add members
    const isOwner = team.owner.toString() === req.user._id.toString();
    const member = team.members.find(m => m.user.toString() === req.user._id.toString());
    const isAdmin = member && member.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add members'
      });
    }

    const { userId, role = 'member' } = req.body;

    // Check if user is already a member
    if (team.members.some(m => m.user.toString() === userId)) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member of this team'
      });
    }

    team.members.push({
      user: userId,
      role
    });

    await team.save();
    await team.populate('members.user', 'name email');

    res.json({
      success: true,
      team
    });
  } catch (error) {
    next(error);
  }
});

// @route   DELETE /api/teams/:id/members/:memberId
// @desc    Remove a member from team
// @access  Private
router.delete('/:id/members/:memberId', async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Only owner or admin can remove members
    const isOwner = team.owner.toString() === req.user._id.toString();
    const member = team.members.find(m => m.user.toString() === req.user._id.toString());
    const isAdmin = member && member.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to remove members'
      });
    }

    team.members = team.members.filter(
      m => m.user.toString() !== req.params.memberId
    );

    await team.save();
    await team.populate('members.user', 'name email');

    res.json({
      success: true,
      team
    });
  } catch (error) {
    next(error);
  }
});

// @route   GET /api/teams/:id/tasks
// @desc    Get all tasks for a team
// @access  Private
router.get('/:id/tasks', async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }

    // Check if user is member
    const isMember = team.owner.toString() === req.user._id.toString() ||
      team.members.some(m => m.user.toString() === req.user._id.toString());

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view team tasks'
      });
    }

    const tasks = await Task.find({ team: team._id })
      .populate('createdBy', 'name email')
      .populate('assignedTo', 'name email')
      .populate('team', 'name');

    res.json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

