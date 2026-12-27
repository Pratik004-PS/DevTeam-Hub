require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Project = require('../models/Project');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Project.deleteMany({}),
      Task.deleteMany({}),
      Activity.deleteMany({}),
    ]);

    const users = await User.create([
      {
        name: 'Alex Rivera',
        email: 'alex@devteamhub.dev',
        password: 'password123',
        role: 'Project Manager',
        title: 'Engineering Lead',
      },
      {
        name: 'Maya Lin',
        email: 'maya@devteamhub.dev',
        password: 'password123',
        role: 'Developer',
        title: 'Senior Full-Stack Engineer',
      },
      {
        name: 'Jordan Patel',
        email: 'jordan@devteamhub.dev',
        password: 'password123',
        role: 'Designer',
        title: 'Product Designer',
      },
      {
        name: 'Samira Chen',
        email: 'samira@devteamhub.dev',
        password: 'password123',
        role: 'QA Engineer',
        title: 'QA Automation Lead',
      },
    ]);

    const [alex, maya, jordan, samira] = users;
    const now = new Date();
    const day = 86400000;

    const projects = await Project.create([
      {
        name: 'DevTeam Cloud Portal v2',
        description: 'Next-gen customer onboarding, SSO integration, and usage telemetry dashboard.',
        status: 'Active',
        startDate: new Date(now.getTime() - 14 * day),
        deadline: new Date(now.getTime() + 21 * day),
        owner: alex._id,
        members: [alex._id, maya._id, jordan._id, samira._id],
      },
      {
        name: 'API Gateway & Rate Limiter',
        description: 'Edge authentication middleware, Redis token bucket rate limiting, and audit logs.',
        status: 'Active',
        startDate: new Date(now.getTime() - 10 * day),
        deadline: new Date(now.getTime() + 14 * day),
        owner: alex._id,
        members: [alex._id, maya._id, samira._id],
      },
      {
        name: 'Mobile Companion App',
        description: 'Push notifications and quick task approvals for iOS and Android.',
        status: 'On Hold',
        startDate: new Date(now.getTime() - 30 * day),
        deadline: new Date(now.getTime() + 45 * day),
        owner: maya._id,
        members: [maya._id, jordan._id],
      },
    ]);

    const [portal, gateway, mobile] = projects;

    await Task.create([
      {
        title: 'Design workspace switcher & topbar',
        description: 'Create high-contrast SaaS navigation shell with responsive sidebar.',
        status: 'Completed',
        priority: 'High',
        dueDate: new Date(now.getTime() - 2 * day),
        project: portal._id,
        assignedTo: jordan._id,
        createdBy: alex._id,
      },
      {
        title: 'Implement JWT auth & role guards',
        description: 'Secure all /api routes with Bearer token verification and ownership checks.',
        status: 'Completed',
        priority: 'High',
        dueDate: new Date(now.getTime() - 1 * day),
        project: portal._id,
        assignedTo: maya._id,
        createdBy: alex._id,
      },
      {
        title: 'Build Recharts analytics widgets',
        description: 'Add task status distribution and project completion bar charts.',
        status: 'In Review',
        priority: 'Medium',
        dueDate: new Date(now.getTime() + 2 * day),
        project: portal._id,
        assignedTo: maya._id,
        createdBy: alex._id,
      },
      {
        title: 'End-to-end Kanban drag & drop tests',
        description: 'Verify status transitions persist across browser reloads.',
        status: 'In Progress',
        priority: 'High',
        dueDate: new Date(now.getTime() + 3 * day),
        project: portal._id,
        assignedTo: samira._id,
        createdBy: alex._id,
      },
      {
        title: 'Configure rate limit response headers',
        description: 'Return X-RateLimit-Remaining and Retry-After on 429 responses.',
        status: 'To Do',
        priority: 'Medium',
        dueDate: new Date(now.getTime() + 5 * day),
        project: gateway._id,
        assignedTo: maya._id,
        createdBy: alex._id,
      },
      {
        title: 'Audit legacy webhook endpoints',
        description: 'Identify deprecated v1 endpoints and schedule sunset notices.',
        status: 'In Progress',
        priority: 'High',
        dueDate: new Date(now.getTime() - 3 * day), // Intentionally overdue for demo
        project: gateway._id,
        assignedTo: alex._id,
        createdBy: alex._id,
      },
      {
        title: 'Draft push notification payload schema',
        description: 'Standardize deep-link routes for task assignment alerts.',
        status: 'To Do',
        priority: 'Low',
        dueDate: new Date(now.getTime() + 10 * day),
        project: mobile._id,
        assignedTo: jordan._id,
        createdBy: maya._id,
      },
    ]);

    await Activity.create([
      {
        action: 'project.created',
        description: 'Alex Rivera created project "DevTeam Cloud Portal v2"',
        user: alex._id,
        project: portal._id,
      },
      {
        action: 'task.status_changed',
        description: 'Maya Lin moved "Implement JWT auth & role guards" to Completed',
        user: maya._id,
        project: portal._id,
      },
      {
        action: 'task.status_changed',
        description: 'Jordan Patel moved "Design workspace switcher & topbar" to Completed',
        user: jordan._id,
        project: portal._id,
      },
      {
        action: 'task.created',
        description: 'Alex Rivera created task "Audit legacy webhook endpoints"',
        user: alex._id,
        project: gateway._id,
      },
    ]);

    console.log('Database seeded successfully!');
    console.log('Demo login: alex@devteamhub.dev / password123');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
};

seed();
