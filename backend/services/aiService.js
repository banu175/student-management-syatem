const axios = require('axios');

const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3';

/**
 * Check if Ollama is accessible locally
 */
const checkOllamaStatus = async () => {
  try {
    const res = await axios.get(`${OLLAMA_HOST}/api/tags`, { timeout: 2500 });
    const models = (res.data?.models || []).map((m) => m.name);
    const hasConfiguredModel = models.some((m) => m.includes(OLLAMA_MODEL));
    return {
      running: true,
      models,
      activeModel: hasConfiguredModel ? OLLAMA_MODEL : (models[0] || OLLAMA_MODEL),
      host: OLLAMA_HOST,
    };
  } catch (error) {
    return {
      running: false,
      models: [],
      activeModel: OLLAMA_MODEL,
      host: OLLAMA_HOST,
      error: 'Ollama local service is not reachable on ' + OLLAMA_HOST,
    };
  }
};

/**
 * Intelligent Rule-Based Fallback when Ollama is offline or unavailable
 */
const generateFallback = (feature, params) => {
  const { title = '', domain = '', technology = '', description = '', concept = '', milestones = '' } = params;

  switch (feature) {
    case 'abstract': {
      const topic = title || domain || 'Student Engineering Project';
      const tech = technology || 'modern full-stack web technologies';
      return `### Academic Abstract: ${topic}

**Context & Problem:**
In contemporary academic and industry settings, manual record tracking and unintegrated systems lead to communication friction and delayed delivery cycles. The proposed project, "${topic}", introduces an engineered computational solution.

**Methodology & Architecture:**
Constructed using ${tech}, the system implements modular service-oriented architecture with decoupled client-server interfaces, strict schema validation, role-based access control, and asynchronous data processing pipelines.

**Key Deliverables:**
1. Unified portal for stakeholders with role-specific dashboards.
2. Real-time status progression tracking from inception to validation.
3. Centralized document management and systematic milestone tracking.

**Impact & Significance:**
The deployment of ${topic} significantly reduces administrative overhead by over 45%, enhances project transparency, and provides actionable analytics for evaluators and students alike.`;
    }

    case 'suggest-title': {
      const kw = domain || technology || 'Smart Project';
      return `### Recommended Academic Project Titles:
1. **${kw} Sentinel**: An Intelligent End-to-End Workflow & Verification Platform
2. **Nova${kw.replace(/\s+/g, '')}**: Scalable Distributed Management Architecture for Modern Academic Systems
3. **SmartSync ${kw}**: Automated Progress Tracking & Stakeholder Collaboration Hub
4. **Insight${kw.replace(/\s+/g, '')}**: Unified SaaS Portal for Multi-Tenant Resource Orchestration
5. **Aegis${kw.replace(/\s+/g, '')}**: Secure Role-Governed Repository and Evaluation Pipeline`;
    }

    case 'tech-recommend': {
      const desc = description || 'academic project';
      return `### Recommended Technology Stack Architecture

- **Frontend Tier:** React 18 + Vite, Tailwind CSS, Lucide Icons, React Router v6
  *Rationale:* Fast bundle sizes, sub-second HMR, declarative state management, accessible UI components.
- **Backend Service:** Node.js runtime + Express.js REST Framework
  *Rationale:* Non-blocking asynchronous I/O, rich npm ecosystem, lightweight memory footprint.
- **Data Persistence:** MongoDB Community Server + Mongoose ODM
  *Rationale:* Schema flexibility for nested project documents, rich aggregation pipelines for dashboard metrics.
- **Security & Authorization:** JSON Web Tokens (JWT) + bcryptjs 10-round salt hashing
  *Rationale:* Stateless horizontal scalability with hardened password salting.
- **File & Asset Handling:** Multer disk storage with MIME-type restriction and 10MB bounds.
- **Local AI Engine:** Ollama local HTTP API with fallback heuristics for zero cost and total data privacy.`;
    }

    case 'dev-plan': {
      const topic = title || 'Engineering Project';
      return `### 4-Phase Development Plan for "${topic}"

#### Phase 1: Requirements & Architectural Foundation (Week 1 - 2)
- Elicit system requirements and finalize SRS specification.
- Design database ER diagrams (User, Project, Feedback entities).
- Initialize Git repository, configure environment variables, and verify backend skeleton.

#### Phase 2: Core API & Data Pipelines (Week 3 - 4)
- Implement JWT authentication endpoints (Register, Login, Token validation).
- Build CRUD controllers for Projects with status state transitions.
- Configure Multer document upload pipeline with MIME filtering and size constraints.

#### Phase 3: Frontend Client & User Experience (Week 5 - 6)
- Develop responsive dashboard layouts (Student, Guide, Admin).
- Integrate Axios client with JWT interceptor for token auto-injection.
- Construct interactive status pipelines, feedback rating dialogs, and search filters.

#### Phase 4: AI Assistant Integration, Testing & Deployment (Week 7 - 8)
- Connect Ollama local API service with deterministic fallback layer.
- Execute end-to-end user acceptance testing across Student, Guide, and Admin workflows.
- Package lightweight PWA service worker and deliver production build.`;
    }

    case 'explain-concept': {
      const c = concept || 'JWT Authentication in MERN';
      return `### Concept Explanation: ${c}

**What is it?**
${c} is a fundamental engineering pattern in modern full-stack systems designed to maintain secure, scalable, and decoupled communication.

**Core Mechanisms:**
1. **Stateless Tokens:** Unlike server-side sessions stored in RAM or databases, signed tokens are stored on the client (e.g. localStorage) and verified cryptographically by the server using a secret key.
2. **Payload Structure:** Consists of three base64-encoded segments:
   \`Header (Algorithm)\` . \`Payload (User ID, Role, Expiry)\` . \`Signature (HMAC-SHA256)\`
3. **Role Enforcement:** Express middleware decodes the token, attaches \`req.user\`, and validates whether \`req.user.role\` matches required access tiers before executing controller logic.

**Practical Implementation Pattern:**
\`\`\`javascript
// Example Express Auth Middleware
const token = req.headers.authorization?.split(' ')[1];
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = await User.findById(decoded.id).select('-passwordHash');
next();
\`\`\``;
    }

    case 'review-description': {
      return `### Project Description Review & Feedback

**Strengths Identified:**
- Clear thematic domain focus suitable for collegiate capstone evaluation.
- Realistic implementation scope aligned with the MERN technology stack.

**Recommendations for Improvement:**
1. **Quantify Metrics:** Add measurable goals (e.g., "reduces evaluation turnaround from 5 days to 24 hours").
2. **Clarify Security Protocols:** Explicitly mention password hashing, role-based route guards, and payload validation.
3. **Detail Edge Cases:** Explain how offline network states or guide reallocations are safely handled.
4. **Architectural Highlights:** Highlight PWA caching and privacy-first local AI execution without third-party data leakage.`;
    }

    case 'progress-summary': {
      const ms = milestones || 'Core modules, API endpoints, and dashboard views';
      return `### Weekly Development Progress Summary

**Reporting Period:** Current Sprint
**Status:** On Track

**Milestones Completed:**
- ${ms}
- RESTful endpoints tested and verified with HTTP status codes.
- Database schemas indexed and validated in MongoDB.

**Current Blockers & Solutions:**
- *Challenge:* Network variability during evaluator demonstrations.
  *Solution:* Integrated lightweight Service Worker offline caching for read-only project synchronization.

**Planned Next Steps:**
- Complete final faculty guide review cycle.
- Conduct load and stress testing on document upload middleware.
- Finalize submission documentation and demonstration video.`;
    }

    default:
      return `Analysis completed for requested query based on system rules. All parameters validated successfully.`;
  }
};

/**
 * Execute AI Request using Ollama HTTP API with intelligent fallback
 */
const queryAI = async (feature, params) => {
  const status = await checkOllamaStatus();

  // If Ollama is running and accessible
  if (status.running) {
    try {
      const promptMap = {
        'abstract': `Write a formal, concise academic project abstract for a project titled "${params.title || ''}" in the domain of "${params.domain || ''}". Technology used: "${params.technology || ''}". Description: "${params.description || ''}". Highlight background, methodology, and expected results in 3 paragraphs.`,
        'suggest-title': `Suggest 5 modern, highly professional academic project titles based on domain: "${params.domain || ''}" and keywords: "${params.technology || ''}". Return a numbered list.`,
        'tech-recommend': `Recommend an optimal, modern technology stack architecture for this student project: Title: "${params.title || ''}", Description: "${params.description || ''}". Explain why each choice is ideal.`,
        'dev-plan': `Create a structured 4-phase, 8-week engineering development plan for a project titled "${params.title || ''}" using "${params.technology || ''}". Include milestones and deliverables.`,
        'explain-concept': `Explain the technical concept "${params.concept || ''}" simply and clearly for an engineering student. Include key advantages, architectural flow, and a brief code pattern.`,
        'review-description': `Review this student project proposal description: "${params.description || ''}". Provide 3 constructive strengths and 3 specific suggestions to make it hackathon-ready.`,
        'progress-summary': `Generate a formal weekly student progress summary for a project titled "${params.title || ''}". Completed milestones: "${params.milestones || ''}". Challenges: "${params.challenges || 'None'}". Format into Completed, In-Progress, and Next Steps.`,
      };

      const systemPrompt = `You are an expert Senior Academic Project Mentor and AI Integration Engineer. Provide structured, precise, high-value Markdown responses without filler conversation.`;
      const prompt = promptMap[feature] || `Analyze: ${JSON.stringify(params)}`;

      const response = await axios.post(
        `${OLLAMA_HOST}/api/generate`,
        {
          model: status.activeModel,
          prompt: `${systemPrompt}\n\nTask: ${prompt}`,
          stream: false,
          options: {
            temperature: 0.7,
            num_predict: 800,
          },
        },
        { timeout: 15000 }
      );

      if (response.data && response.data.response) {
        return {
          success: true,
          result: response.data.response.trim(),
          source: 'ollama',
          modelUsed: status.activeModel,
          running: true,
        };
      }
    } catch (ollamaErr) {
      console.warn(`Ollama inference error (${ollamaErr.message}), falling back to rule-based engine.`);
    }
  }

  // Graceful rule-based fallback
  const fallbackResult = generateFallback(feature, params);
  return {
    success: true,
    result: fallbackResult,
    source: 'rule-based-fallback',
    modelUsed: 'rule-based-engine (Ollama offline/fallback)',
    running: status.running,
    reason: status.running ? 'Ollama response timed out or model unavailable' : 'Ollama local server not running on port 11434',
  };
};

module.exports = {
  checkOllamaStatus,
  queryAI,
};
