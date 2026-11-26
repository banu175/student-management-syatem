process.env.PORT = '5005';
process.env.NODE_ENV = 'test';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/student_project_db';
process.env.JWT_SECRET = 'hackathon_student_project_mgmt_secret_key_2026';

const axios = require('axios');
const connectDB = require('./config/db');
const { app } = require('./server');

const BASE_URL = 'http://127.0.0.1:5005/api';

const runTests = async () => {
  console.log('🧪 Starting Full System Integration Test Suite on port 5005...\n');

  // Connect to DB and start Express server
  await connectDB();
  const server = app.listen(5005);
  console.log('Test server active on port 5005.\n');

  let passed = 0;
  let total = 0;

  const test = async (name, fn) => {
    total++;
    process.stdout.write(`[Test ${total}] ${name} ... `);
    try {
      await fn();
      passed++;
      console.log('✅ PASSED');
    } catch (err) {
      console.log('❌ FAILED:', err.response?.data?.message || err.message);
    }
  };

  try {
    let studentToken, guideToken, adminToken;
    let studentUser, guideUser, adminUser;
    let testProjectId;

    // 1. Test Health
    await test('Server Health Check (GET /api/health)', async () => {
      const res = await axios.get(`${BASE_URL}/health`);
      if (res.data.status !== 'healthy') throw new Error('Unhealthy status');
    });

    // 2. Authentication: Student Login
    await test('Student Login (POST /api/auth/login)', async () => {
      const res = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'rahul@student.edu',
        password: 'Password@123',
      });
      studentToken = res.data.token;
      studentUser = res.data.user;
      if (!studentToken || studentUser.role !== 'student') throw new Error('Student auth failed');
    });

    // 3. Authentication: Guide Login
    await test('Guide Login (POST /api/auth/login)', async () => {
      const res = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'kumar@faculty.edu',
        password: 'Password@123',
      });
      guideToken = res.data.token;
      guideUser = res.data.user;
      if (!guideToken || guideUser.role !== 'guide') throw new Error('Guide auth failed');
    });

    // 4. Authentication: Admin Login
    await test('Admin Login (POST /api/auth/login)', async () => {
      const res = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'admin@university.edu',
        password: 'Password@123',
      });
      adminToken = res.data.token;
      adminUser = res.data.user;
      if (!adminToken || adminUser.role !== 'admin') throw new Error('Admin auth failed');
    });

    // 5. Auth /me check
    await test('Verify Current User Identity (GET /api/auth/me)', async () => {
      const res = await axios.get(`${BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      if (res.data.user.email !== 'rahul@student.edu') throw new Error('User identity mismatch');
    });

    // 6. Dashboard Stats (Section 9 Requirement)
    await test('Dashboard Real MongoDB Aggregation (GET /api/dashboard/stats)', async () => {
      const res = await axios.get(`${BASE_URL}/dashboard/stats`);
      const { stats, statusChartData } = res.data;
      if (typeof stats.totalProjects !== 'number' || stats.totalProjects < 8) {
        throw new Error(`Expected at least 8 projects, got ${stats.totalProjects}`);
      }
      if (!Array.isArray(statusChartData) || statusChartData.length === 0) {
        throw new Error('Chart distribution data missing');
      }
    });

    // 7. Requirement 1: Add new student project details
    await test('Req 1: Add New Student Project Details (POST /api/projects)', async () => {
      const res = await axios.post(
        `${BASE_URL}/projects`,
        {
          projectId: 'P999',
          projectTitle: 'Automated Solar Tracking Array',
          technology: 'Arduino & Next.js',
          description: 'Dual-axis dual sensor solar irradiance tracking platform for maximum photovoltaic absorption.',
        },
        { headers: { Authorization: `Bearer ${studentToken}` } }
      );
      if (res.data.project.projectId !== 'P999') throw new Error('Project ID mismatch');
      testProjectId = res.data.project._id;
    });

    // 8. Requirement 2: Display all submitted projects
    await test('Req 2: Display All Submitted Projects (GET /api/projects)', async () => {
      const res = await axios.get(`${BASE_URL}/projects`);
      if (!Array.isArray(res.data.projects) || res.data.projects.length < 9) {
        throw new Error('Expected at least 9 projects in total');
      }
    });

    // 9. Requirement 3: Search projects by title or technology
    await test('Req 3: Search Projects by Technology / Title (GET /api/projects?search=MERN)', async () => {
      const res = await axios.get(`${BASE_URL}/projects?search=MERN`);
      if (res.data.count < 1) throw new Error('Search failed to return MERN projects');
    });

    // 10. Requirement 4: Update project information
    await test('Req 4: Update Project Information (PUT /api/projects/:id)', async () => {
      const res = await axios.put(
        `${BASE_URL}/projects/${testProjectId}`,
        {
          projectTitle: 'Automated Solar Tracking Array v2',
          technology: 'ESP32 & React Native',
        },
        { headers: { Authorization: `Bearer ${studentToken}` } }
      );
      if (res.data.project.projectTitle !== 'Automated Solar Tracking Array v2') {
        throw new Error('Project title update failed');
      }
    });

    // 11. Requirement 6: Assign project guides to students
    await test('Req 6: Assign Project Guide (POST /api/users/assign-guide)', async () => {
      const res = await axios.post(
        `${BASE_URL}/users/assign-guide`,
        {
          projectId: testProjectId,
          guideId: guideUser._id,
        },
        { headers: { Authorization: `Bearer ${adminToken}` } }
      );
      if (res.data.project.guideName !== guideUser.name) {
        throw new Error('Guide assignment mismatch');
      }
    });

    // 12. Requirement 7: Upload project documents
    await test('Req 7: Upload Project Document (POST /api/projects/:id/documents)', async () => {
      const boundary = '--------------------------boundary123';
      const fileContent = 'Simulated SRS Document content for project testing.';
      const body = Buffer.concat([
        Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="document"; filename="Test_SRS.txt"\r\nContent-Type: text/plain\r\n\r\n`),
        Buffer.from(fileContent),
        Buffer.from(`\r\n--${boundary}--\r\n`),
      ]);

      const res = await axios.post(`${BASE_URL}/projects/${testProjectId}/documents`, body, {
        headers: {
          Authorization: `Bearer ${studentToken}`,
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
        },
      });
      if (!res.data.documents || res.data.documents.length === 0) {
        throw new Error('Document attachment failed');
      }
    });

    // 13. Requirement 8: Update development status
    await test('Req 8: Update Development Status (PUT /api/projects/:id/status)', async () => {
      const res = await axios.put(
        `${BASE_URL}/projects/${testProjectId}/status`,
        { status: 'In Progress' },
        { headers: { Authorization: `Bearer ${guideToken}` } }
      );
      if (res.data.project.status !== 'In Progress') {
        throw new Error('Status update mismatch');
      }
    });

    // 14. Requirement 9: Provide feedback on submitted projects
    await test('Req 9: Provide Feedback on Project (POST /api/projects/:id/feedback)', async () => {
      const res = await axios.post(
        `${BASE_URL}/projects/${testProjectId}/feedback`,
        {
          comments: 'Commendable hardware prototype. Include irradiance curve graphs in the final report.',
          rating: 5,
        },
        { headers: { Authorization: `Bearer ${guideToken}` } }
      );
      if (res.data.feedback.rating !== 5) throw new Error('Feedback rating mismatch');
    });

    // 15. Guide specific route
    await test('Guide Assigned Projects (GET /api/projects/guide/:guideId)', async () => {
      const res = await axios.get(`${BASE_URL}/projects/guide/${guideUser._id}`);
      if (!Array.isArray(res.data.projects)) throw new Error('Expected projects array');
    });

    // 16. Requirement 5: Delete project records
    await test('Req 5: Delete Project Record (DELETE /api/projects/:id)', async () => {
      const res = await axios.delete(`${BASE_URL}/projects/${testProjectId}`, {
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!res.data.success) throw new Error('Project delete failed');
    });

    // 17. AI Service: Status and Rule-based Fallback
    await test('AI Assistant: Status & Fallback Engine (POST /api/ai/assistant)', async () => {
      const statusRes = await axios.get(`${BASE_URL}/ai/status`);
      if (typeof statusRes.data.status.running !== 'boolean') {
        throw new Error('AI status response invalid');
      }

      const aiRes = await axios.post(`${BASE_URL}/ai/assistant`, {
        feature: 'abstract',
        params: {
          title: 'Smart Agriculture Sensor Network',
          technology: 'LoRaWAN and MERN Stack',
          domain: 'Precision Farming',
        },
      });
      if (!aiRes.data.result || aiRes.data.result.length < 50) {
        throw new Error('AI abstract response too short or empty');
      }
    });

    console.log(`\n🎉 Results: ${passed} / ${total} tests passed successfully!`);
    server.close();
    process.exit(passed === total ? 0 : 1);
  } catch (fatal) {
    console.error('Fatal test error:', fatal);
    server.close();
    process.exit(1);
  }
};

runTests();
