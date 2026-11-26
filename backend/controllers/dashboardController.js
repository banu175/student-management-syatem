const Project = require('../models/Project');
const User = require('../models/User');
const Feedback = require('../models/Feedback');

// GET /api/dashboard/stats
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalProjects,
      submittedProjects,
      underReviewProjects,
      approvedProjects,
      inProgressProjects,
      onHoldProjects,
      completedProjects,
      rejectedProjects,
      totalStudents,
      totalGuides,
      recentProjects,
      recentFeedbacks,
    ] = await Promise.all([
      Project.countDocuments(),
      Project.countDocuments({ status: 'Submitted' }),
      Project.countDocuments({ status: 'Under Review' }),
      Project.countDocuments({ status: 'Approved' }),
      Project.countDocuments({ status: 'In Progress' }),
      Project.countDocuments({ status: 'On Hold' }),
      Project.countDocuments({ status: 'Completed' }),
      Project.countDocuments({ status: 'Rejected' }),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'guide' }),
      Project.find().sort({ createdAt: -1 }).limit(5).select('projectId projectTitle studentName status technology createdAt'),
      Feedback.find().sort({ createdAt: -1 }).limit(5).populate('projectId', 'projectId projectTitle'),
    ]);

    const pendingProjects = submittedProjects + underReviewProjects;

    const statusChartData = [
      { name: 'Submitted', count: submittedProjects, color: '#3B82F6' },
      { name: 'Under Review', count: underReviewProjects, color: '#F59E0B' },
      { name: 'Approved', count: approvedProjects, color: '#10B981' },
      { name: 'In Progress', count: inProgressProjects, color: '#8B5CF6' },
      { name: 'On Hold', count: onHoldProjects, color: '#EC4899' },
      { name: 'Completed', count: completedProjects, color: '#059669' },
      { name: 'Rejected', count: rejectedProjects, color: '#EF4444' },
    ];

    res.status(200).json({
      success: true,
      stats: {
        totalProjects,
        pendingProjects,
        approvedProjects,
        inProgressProjects,
        completedProjects,
        onHoldProjects,
        rejectedProjects,
        totalStudents,
        totalGuides,
      },
      statusChartData,
      recentActivity: {
        recentProjects,
        recentFeedbacks,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
};
