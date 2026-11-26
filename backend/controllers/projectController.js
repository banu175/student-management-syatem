const mongoose = require('mongoose');
const Project = require('../models/Project');
const Feedback = require('../models/Feedback');
const User = require('../models/User');

// Helper to find project by _id or projectId
const findProjectByIdOrCode = async (idParam) => {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    const project = await Project.findById(idParam);
    if (project) return project;
  }
  return await Project.findOne({ projectId: idParam.toUpperCase() });
};

// 1. POST /api/projects - Add new student project
const createProject = async (req, res, next) => {
  try {
    let {
      projectId,
      projectTitle,
      studentName,
      technology,
      description,
      submissionDate,
      status,
    } = req.body;

    if (!projectTitle || !technology || !description) {
      return res.status(400).json({
        success: false,
        message: 'Project title, technology, and description are required.',
      });
    }

    // Auto-generate projectId if not provided
    if (!projectId || !projectId.trim()) {
      const count = await Project.countDocuments();
      projectId = `P${101 + count}`;
    } else {
      projectId = projectId.trim().toUpperCase();
      const existing = await Project.findOne({ projectId });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Project ID '${projectId}' already exists. Please use a unique ID.`,
        });
      }
    }

    const studentId = req.user?._id || null;
    const resolvedStudentName = req.user?.name || studentName?.trim() || 'Anonymous Student';

    const project = await Project.create({
      projectId,
      projectTitle: projectTitle.trim(),
      studentId,
      studentName: resolvedStudentName,
      guideId: null,
      guideName: 'Unassigned',
      technology: technology.trim(),
      description: description.trim(),
      status: status || 'Submitted',
      submissionDate: submissionDate || new Date().toISOString().split('T')[0],
      documents: [],
    });

    res.status(201).json({
      success: true,
      message: 'Project proposal created successfully.',
      project,
    });
  } catch (error) {
    next(error);
  }
};

// 2 & 3. GET /api/projects - Display all submitted projects with search and filter
const getAllProjects = async (req, res, next) => {
  try {
    const { search, status, technology, guideId, studentId } = req.query;
    const query = {};

    // Search by title or technology
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { projectTitle: searchRegex },
        { technology: searchRegex },
        { projectId: searchRegex },
        { studentName: searchRegex },
      ];
    }

    // Filter by status
    if (status && status !== 'all') {
      query.status = status;
    }

    // Filter by technology
    if (technology) {
      query.technology = new RegExp(technology.trim(), 'i');
    }

    // Filter by guideId
    if (guideId) {
      if (mongoose.Types.ObjectId.isValid(guideId)) {
        query.guideId = guideId;
      } else {
        query.guideName = new RegExp(guideId.trim(), 'i');
      }
    }

    // Filter by studentId
    if (studentId) {
      if (mongoose.Types.ObjectId.isValid(studentId)) {
        query.studentId = studentId;
      } else {
        query.studentName = new RegExp(studentId.trim(), 'i');
      }
    }

    const projects = await Project.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:id - Get single project details
const getProjectById = async (req, res, next) => {
  try {
    const project = await findProjectByIdOrCode(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project '${req.params.id}' not found.`,
      });
    }

    // Also fetch associated feedbacks
    const feedbacks = await Feedback.find({ projectId: project._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      project,
      feedbacks,
    });
  } catch (error) {
    next(error);
  }
};

// 4. PUT /api/projects/:id - Update project details
const updateProject = async (req, res, next) => {
  try {
    const project = await findProjectByIdOrCode(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project '${req.params.id}' not found.`,
      });
    }

    // Role permission check:
    // If student, can only update own project
    if (req.user && req.user.role === 'student') {
      if (project.studentId && project.studentId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You can only edit your own project proposals.',
        });
      }
    }

    const {
      projectTitle,
      technology,
      description,
      submissionDate,
      status,
      guideId,
      guideName,
    } = req.body;

    if (projectTitle) project.projectTitle = projectTitle.trim();
    if (technology) project.technology = technology.trim();
    if (description) project.description = description.trim();
    if (submissionDate) project.submissionDate = submissionDate;

    // Only admin or guide can update status directly from general update
    if (status && (!req.user || req.user.role !== 'student')) {
      project.status = status;
    }

    // Only admin can change guide
    if (guideName && (!req.user || req.user.role === 'admin')) {
      project.guideName = guideName.trim();
      if (guideId) project.guideId = guideId;
    }

    await project.save();

    res.status(200).json({
      success: true,
      message: 'Project updated successfully.',
      project,
    });
  } catch (error) {
    next(error);
  }
};

// 5. DELETE /api/projects/:id - Delete project record
const deleteProject = async (req, res, next) => {
  try {
    const project = await findProjectByIdOrCode(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project '${req.params.id}' not found.`,
      });
    }

    // Check permissions: Admin can delete any; Student can delete their own
    if (req.user && req.user.role === 'student') {
      if (project.studentId && project.studentId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You can only delete your own projects.',
        });
      }
    }

    // Delete associated feedbacks
    await Feedback.deleteMany({ projectId: project._id });
    await Project.deleteOne({ _id: project._id });

    res.status(200).json({
      success: true,
      message: `Project '${project.projectId}' deleted successfully.`,
    });
  } catch (error) {
    next(error);
  }
};

// 6. GET /api/projects/guide/:guideId - View projects assigned to a guide
const getProjectsByGuide = async (req, res, next) => {
  try {
    const { guideId } = req.params;
    let query = {};

    if (mongoose.Types.ObjectId.isValid(guideId)) {
      query = { guideId };
    } else {
      query = { guideName: new RegExp(guideId.trim(), 'i') };
    }

    const projects = await Project.find(query).sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    next(error);
  }
};

// 8. PUT /api/projects/:id/status - Update development status
const updateProjectStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowedStatuses = [
      'Submitted',
      'Under Review',
      'Approved',
      'In Progress',
      'On Hold',
      'Completed',
      'Rejected',
    ];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Must be one of: ${allowedStatuses.join(', ')}`,
      });
    }

    const project = await findProjectByIdOrCode(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project '${req.params.id}' not found.`,
      });
    }

    // Permission: Only assigned guide or admin can update status
    if (req.user && req.user.role === 'guide') {
      if (project.guideId && project.guideId.toString() !== req.user._id.toString()) {
        return res.status(403).json({
          success: false,
          message: 'Access denied: You can only update the status of projects assigned to you.',
        });
      }
    }

    project.status = status;
    await project.save();

    res.status(200).json({
      success: true,
      message: `Project status updated to '${status}'.`,
      project,
    });
  } catch (error) {
    next(error);
  }
};

// 9. POST /api/projects/:id/feedback - Provide feedback on submitted projects
const addFeedback = async (req, res, next) => {
  try {
    const { comments, rating } = req.body;

    if (!comments || !comments.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Feedback comments are required.',
      });
    }

    const project = await findProjectByIdOrCode(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project '${req.params.id}' not found.`,
      });
    }

    const guideId = req.user?._id || new mongoose.Types.ObjectId();
    const guideName = req.user?.name || req.body.guideName || 'Project Guide';

    const feedback = await Feedback.create({
      projectId: project._id,
      guideId,
      guideName,
      comments: comments.trim(),
      rating: Number(rating) || 5,
    });

    res.status(201).json({
      success: true,
      message: 'Feedback added successfully.',
      feedback,
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/projects/:id/feedback - Retrieve feedback for a project
const getProjectFeedback = async (req, res, next) => {
  try {
    const project = await findProjectByIdOrCode(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project '${req.params.id}' not found.`,
      });
    }

    const feedbacks = await Feedback.find({ projectId: project._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedbacks.length,
      feedbacks,
    });
  } catch (error) {
    next(error);
  }
};

// 7. POST /api/projects/:id/documents - Upload project documents
const uploadProjectDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded. Please select a document to upload.',
      });
    }

    const project = await findProjectByIdOrCode(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: `Project '${req.params.id}' not found.`,
      });
    }

    const newDoc = {
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: `/uploads/${req.file.filename}`,
      fileSize: req.file.size,
      mimetype: req.file.mimetype,
      uploadedAt: new Date(),
    };

    project.documents.push(newDoc);
    await project.save();

    res.status(200).json({
      success: true,
      message: 'Document uploaded successfully.',
      document: newDoc,
      documents: project.documents,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectsByGuide,
  updateProjectStatus,
  addFeedback,
  getProjectFeedback,
  uploadProjectDocument,
};
