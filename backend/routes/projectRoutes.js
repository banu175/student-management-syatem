const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { verifyToken } = require('../middleware/auth');
const {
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
} = require('../controllers/projectController');

// Guide-specific route (place before /:id)
router.get('/guide/:guideId', getProjectsByGuide);

// Core Project CRUD
router.post('/', verifyToken, createProject);
router.get('/', getAllProjects);
router.get('/:id', getProjectById);
router.put('/:id', verifyToken, updateProject);
router.delete('/:id', verifyToken, deleteProject);

// Status updates
router.put('/:id/status', verifyToken, updateProjectStatus);

// Feedback routes
router.post('/:id/feedback', verifyToken, addFeedback);
router.get('/:id/feedback', getProjectFeedback);

// Document upload route
router.post('/:id/documents', verifyToken, upload.single('document'), uploadProjectDocument);

module.exports = router;
