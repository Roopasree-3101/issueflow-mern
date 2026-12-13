import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Issue from './models/Issue.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/issueflow';

const SAMPLE_ISSUES = [
  {
    title: 'API gateway returns 502 on spike traffic',
    description: 'Upstream timeout triggers 502 responses when concurrent requests exceed 250/sec during peak hours.',
    status: 'Open',
    priority: 'Critical',
    category: 'Infrastructure',
    assignee: 'Roopa Sree',
  },
  {
    title: 'Add email validation feedback on signup form',
    description: 'Users submitting malformed email addresses only see a generic banner instead of field-level guidance.',
    status: 'In Progress',
    priority: 'High',
    category: 'Bug',
    assignee: 'Aarav Patel',
  },
  {
    title: 'Rotate expired staging TLS certificate',
    description: 'Staging ingress certificate expires in 5 days; automate renewal check in deployment pipeline.',
    status: 'Open',
    priority: 'High',
    category: 'Security',
    assignee: 'Meera Nair',
  },
  {
    title: 'Export filtered issues to CSV report',
    description: 'Allow team leads to export currently filtered issues for weekly sprint retrospectives.',
    status: 'In Progress',
    priority: 'Medium',
    category: 'Feature',
    assignee: 'Roopa Sree',
  },
  {
    title: 'Document local MongoDB setup in onboarding guide',
    description: 'Add step-by-step connection string examples for local MongoDB Community and MongoDB Atlas.',
    status: 'Resolved',
    priority: 'Low',
    category: 'Documentation',
    assignee: 'Karthik Rao',
  },
];

async function seedDatabase() {
  try {
    await connectDB(MONGO_URI);
    await Issue.deleteMany({});
    const inserted = await Issue.insertMany(SAMPLE_ISSUES);
    console.log(`Seeded ${inserted.length} sample issues into MongoDB.`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
