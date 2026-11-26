const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Feedback = require('./models/Feedback');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_project_db';

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB for seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB successfully.');

    // Clear existing data
    console.log('Clearing existing records...');
    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Feedback.deleteMany({}),
    ]);

    console.log('Seeding Users...');
    // Create Users
    const defaultPassword = 'Password@123';
    const passwordHash = await User.hashPassword(defaultPassword);

    // 1 Admin
    const admin = await User.create({
      name: 'System Administrator',
      email: 'admin@university.edu',
      passwordHash,
      role: 'admin',
      department: 'Dean Office & Computing Services',
    });

    // 2 Guides
    const guide1 = await User.create({
      name: 'Prof. Kumar',
      email: 'kumar@faculty.edu',
      passwordHash,
      role: 'guide',
      department: 'Computer Science & Engineering',
    });

    const guide2 = await User.create({
      name: 'Dr. Anita Rao',
      email: 'anita@faculty.edu',
      passwordHash,
      role: 'guide',
      department: 'Information Technology',
    });

    // 3 Students
    const student1 = await User.create({
      name: 'Rahul Sharma',
      email: 'rahul@student.edu',
      passwordHash,
      role: 'student',
      department: 'Computer Science & Engineering',
      studentId: 'STU101',
    });

    const student2 = await User.create({
      name: 'Priya Patel',
      email: 'priya@student.edu',
      passwordHash,
      role: 'student',
      department: 'Computer Science & Engineering',
      studentId: 'STU102',
    });

    const student3 = await User.create({
      name: 'Arun Verma',
      email: 'arun@student.edu',
      passwordHash,
      role: 'student',
      department: 'Information Technology',
      studentId: 'STU103',
    });

    console.log('Users created successfully (1 Admin, 2 Guides, 3 Students).');

    // 8 Sample Projects
    console.log('Seeding 8 Sample Projects...');
    const projectsData = [
      {
        projectId: 'P101',
        projectTitle: 'Online Banking System',
        studentId: student1._id,
        studentName: student1.name,
        guideId: guide1._id,
        guideName: guide1.name,
        technology: 'MERN Stack',
        description: 'Secure full-stack financial portal with multi-factor authentication, account transfer audits, ledger encryption, and real-time transaction reconciliation using React and Node.js.',
        status: 'In Progress',
        submissionDate: '2026-11-03',
        documents: [
          {
            originalName: 'P101_System_Architecture_SRS.pdf',
            fileName: 'sample_doc_1.pdf',
            filePath: '/uploads/sample_doc_1.pdf',
            fileSize: 1048576,
            mimetype: 'application/pdf',
          },
        ],
      },
      {
        projectId: 'P102',
        projectTitle: 'AI-Powered Medical Image Segmentation',
        studentId: student2._id,
        studentName: student2.name,
        guideId: guide2._id,
        guideName: guide2.name,
        technology: 'Python & TensorFlow',
        description: 'Convolutional neural network pipeline for automated brain tumor and lung lesion segmentation from CT and MRI scans with Dice coefficient metric evaluation.',
        status: 'Under Review',
        submissionDate: '2026-11-04',
        documents: [],
      },
      {
        projectId: 'P103',
        projectTitle: 'Decentralized Voting System',
        studentId: student3._id,
        studentName: student3.name,
        guideId: guide1._id,
        guideName: guide1.name,
        technology: 'Solidity & React',
        description: 'Tamper-proof collegiate student council ballot system running on Ethereum Sepolia testnet with MetaMask wallet cryptographic identity validation.',
        status: 'Approved',
        submissionDate: '2026-11-01',
        documents: [],
      },
      {
        projectId: 'P104',
        projectTitle: 'Autonomous Delivery Drone Dispatcher',
        studentId: student1._id,
        studentName: student1.name,
        guideId: guide2._id,
        guideName: guide2.name,
        technology: 'Node.js & OpenCV',
        description: 'Real-time telemetry and geofenced routing engine for urban drone delivery fleets, including obstacle avoidance feeds and automated battery dock landing protocols.',
        status: 'Completed',
        submissionDate: '2026-10-25',
        documents: [],
      },
      {
        projectId: 'P105',
        projectTitle: 'Campus Smart Parking IoT Monitor',
        studentId: student2._id,
        studentName: student2.name,
        guideId: guide1._id,
        guideName: guide1.name,
        technology: 'ESP32 & MERN',
        description: 'Ultrasonic sensor arrays linked to ESP32 microcontrollers broadcasting occupancy over MQTT to an Express backend and live React interactive vacancy map.',
        status: 'In Progress',
        submissionDate: '2026-11-05',
        documents: [],
      },
      {
        projectId: 'P106',
        projectTitle: 'Automated Student Attendance via Face ID',
        studentId: student3._id,
        studentName: student3.name,
        guideId: null,
        guideName: 'Unassigned',
        technology: 'FastAPI & React Native',
        description: 'Mobile classroom check-in application with facial recognition anti-spoofing liveness detection and automated ERP biometric sync.',
        status: 'Submitted',
        submissionDate: '2026-11-06',
        documents: [],
      },
      {
        projectId: 'P107',
        projectTitle: 'Predictive Crop Disease Diagnostic Tool',
        studentId: student1._id,
        studentName: student1.name,
        guideId: guide1._id,
        guideName: guide1.name,
        technology: 'PyTorch & Express',
        description: 'Mobile-first deep learning diagnostic tool identifying 38 distinct crop leaf pathogens from camera photos with pesticide and remedy recommendations.',
        status: 'On Hold',
        submissionDate: '2026-10-28',
        documents: [],
      },
      {
        projectId: 'P108',
        projectTitle: 'Cyber Threat Intelligence Scanner',
        studentId: student2._id,
        studentName: student2.name,
        guideId: guide2._id,
        guideName: guide2.name,
        technology: 'Go & React',
        description: 'Network perimeter vulnerability scanner querying national CVE databases, auditing TLS certificate configurations, and charting CVSS hazard severity.',
        status: 'Approved',
        submissionDate: '2026-11-02',
        documents: [],
      },
    ];

    const createdProjects = await Project.insertMany(projectsData);
    console.log(`Created ${createdProjects.length} sample projects.`);

    // Seed Sample Feedbacks
    console.log('Seeding Sample Feedbacks...');
    await Feedback.create([
      {
        projectId: createdProjects[0]._id, // P101
        guideId: guide1._id,
        guideName: guide1.name,
        comments: 'Initial architecture looks robust. Ensure strict JWT token refresh and input sanitization on all banking endpoints before mid-term demonstration.',
        rating: 5,
        createdAt: new Date('2026-11-04T10:30:00Z'),
      },
      {
        projectId: createdProjects[1]._id, // P102
        guideId: guide2._id,
        guideName: guide2.name,
        comments: 'Well structured proposal. Recommend testing with benchmark dataset (ISIC 2024) to evaluate precision and recall against medical baselines.',
        rating: 4,
        createdAt: new Date('2026-11-05T14:15:00Z'),
      },
      {
        projectId: createdProjects[4]._id, // P105
        guideId: guide1._id,
        guideName: guide1.name,
        comments: 'Sensor calibrations in the parking garage should account for ambient sunlight interference. MQTT packet latency should be profiled.',
        rating: 4,
        createdAt: new Date('2026-11-07T09:00:00Z'),
      },
    ]);

    console.log('✅ Seed completed successfully!');
    console.log('\n================ DEMO CREDENTIALS ================');
    console.log('Default Password for all seeded accounts: Password@123\n');
    console.log('1. Admin:   admin@university.edu');
    console.log('2. Guide 1: kumar@faculty.edu  (Prof. Kumar)');
    console.log('3. Guide 2: anita@faculty.edu  (Dr. Anita Rao)');
    console.log('4. Student: rahul@student.edu  (Rahul Sharma, STU101)');
    console.log('5. Student: priya@student.edu  (Priya Patel, STU102)');
    console.log('6. Student: arun@student.edu   (Arun Verma, STU103)');
    console.log('====================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
