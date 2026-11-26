const mongoose = require('mongoose');
const User = require('../models/User');
const Project = require('../models/Project');

// GET /api/users - Get all users with optional role filtering
const getUsers = async (req, res, next) => {
  try {
    const { role, department } = req.query;
    const query = {};

    if (role) {
      query.role = role.toLowerCase();
    }
    if (department) {
      query.department = new RegExp(department.trim(), 'i');
    }

    const users = await User.find(query).select('-passwordHash').sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    next(error);
  }
};

// 6. POST /api/users/assign-guide - Assign guide to student project
const assignGuide = async (req, res, next) => {
  try {
    const { projectId, guideId } = req.body;

    if (!projectId || !guideId) {
      return res.status(400).json({
        success: false,
        message: 'Both projectId and guideId are required for assignment.',
      });
    }

    // Verify guide user exists and has role 'guide'
    const guide = await User.findById(guideId);
    if (!guide || guide.role !== 'guide') {
      return res.status(400).json({
        success: false,
        message: 'Selected user is not a valid faculty guide.',
      });
    }

    // Find project
    let project;
    if (mongoose.Types.ObjectId.isValid(projectId)) {
      project = await Project.findById(projectId);
    }
    if (!project) {
      project = await Project.findOne({ projectId: projectId.toUpperCase() });
    }

    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project '${projectId}' not found.`,
      });
    }

    project.guideId = guide._id;
    project.guideName = guide.name;
    if (project.status === 'Submitted') {
      project.status = 'Under Review';
    }

    await project.save();

    res.status(200).json({
      success: true,
      message: `Guide '${guide.name}' successfully assigned to project '${project.projectTitle}'.`,
      project,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/users/:id - Delete a user (Admin only)
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: `User '${user.name}' (${user.email}) deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  assignGuide,
  deleteUser,
};
