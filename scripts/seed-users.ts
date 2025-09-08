/**
 * Script to seed the database with sample users
 * Run with: MONGODB_URI="your-mongodb-uri" npx tsx scripts/seed-users.ts
 */

import bcrypt from 'bcryptjs';
import { db } from '../lib/db';
import { User } from '../lib/schema';

async function seedUsers() {
  try {
    console.log('🌱 Starting user seeding...');
    
    // Connect to database
    console.log('🔗 Connecting to database...');
    await db.connect();
    console.log('✅ Database connected');
    
    // Check if users already exist
    const userCount = await User.countDocuments({});
    console.log(`📊 Current user count: ${userCount}`);
    
    // Users to create
    const usersToCreate = [
      {
        email: 'admin@jharkhandmc.gov.in',
        name: 'Municipal Administrator',
        password: 'demo123',
        role: 'admin',
        department: 'Administration',
        permissions: ['*'],
        isActive: true,
        isVerified: true
      },
      {
        email: 'manager@jharkhandmc.gov.in',
        name: 'Department Manager',
        password: 'demo123',
        role: 'manager',
        department: 'Public Works',
        permissions: ['dashboard.view', 'issues.manage', 'community.moderate', 'reports.view'],
        isActive: true,
        isVerified: true
      },
      {
        email: 'staff@jharkhandmc.gov.in',
        name: 'Field Agent',
        password: 'demo123',
        role: 'staff',
        department: 'Field Operations',
        permissions: ['dashboard.view', 'issues.update', 'community.view'],
        isActive: true,
        isVerified: true
      }
    ];
    
    for (const userData of usersToCreate) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });
      
      if (existingUser) {
        console.log(`⏭️ User already exists: ${userData.email}`);
        continue;
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const newUser = await User.create({
        ...userData,
        password: hashedPassword
      });
      
      console.log(`✅ Created user: ${newUser.email} (${newUser.role})`);
    }
    
    // Display final user count
    const finalCount = await User.countDocuments({});
    console.log(`📊 Final user count: ${finalCount}`);
    
    // List all users
    const allUsers = await User.find({}, 'email name role department isActive').lean();
    console.log('👥 All users in database:');
    allUsers.forEach(user => {
      console.log(`  - ${user.email} | ${user.name} | ${user.role} | ${user.department} | Active: ${user.isActive}`);
    });
    
    console.log('🌱 User seeding completed!');
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding users:', error);
    process.exit(1);
  }
}

// Run the seeding
seedUsers();
