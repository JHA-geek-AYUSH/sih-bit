/**
 * Migration script to add timeline entries to existing issues
 * Run with: npx tsx scripts/migrate-issue-timelines.ts
 */

import { db } from '../lib/db';
import { Issue } from '../lib/schema';

async function migrateIssueTimelines() {
  try {
    console.log('🔄 Starting timeline migration for existing issues...');
    
    // Connect to database
    console.log('🔗 Connecting to database...');
    await db.connect();
    console.log('✅ Database connected');
    
    // Find issues without timeline or with empty timeline
    const issuesWithoutTimeline = await Issue.find({
      $or: [
        { timeline: { $exists: false } },
        { timeline: { $size: 0 } },
        { timeline: null }
      ]
    });
    
    console.log(`📊 Found ${issuesWithoutTimeline.length} issues without timeline`);
    
    if (issuesWithoutTimeline.length === 0) {
      console.log('✅ All issues already have timeline entries. Migration not needed.');
      return;
    }
    
    let updatedCount = 0;
    
    // Update each issue with initial timeline entry
    for (const issue of issuesWithoutTimeline) {
      const initialTimelineEntry = {
        id: `t${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        type: 'status_change',
        timestamp: issue.createdAt || new Date(),
        user: issue.reportedBy || 'Anonymous',
        userRole: 'citizen',
        content: `Issue reported: ${issue.title}`,
        metadata: {
          oldValue: null,
          newValue: issue.status || 'open',
          images: issue.images || [],
        },
      };
      
      // Update the issue with timeline
      await Issue.updateOne(
        { _id: issue._id },
        { 
          $set: { 
            timeline: [initialTimelineEntry]
          }
        }
      );
      
      updatedCount++;
      console.log(`✅ Updated issue "${issue.title}" (${updatedCount}/${issuesWithoutTimeline.length})`);
    }
    
    console.log(`🎉 Migration completed! Updated ${updatedCount} issues with timeline entries.`);
    
    // Verify the migration
    const verifyCount = await Issue.countDocuments({
      $or: [
        { timeline: { $exists: false } },
        { timeline: { $size: 0 } },
        { timeline: null }
      ]
    });
    
    console.log(`🔍 Verification: ${verifyCount} issues still without timeline (should be 0)`);
    
    if (verifyCount === 0) {
      console.log('✅ Migration verification successful!');
    } else {
      console.log('⚠️ Migration verification failed. Some issues still need timeline entries.');
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error during migration:', error);
    process.exit(1);
  }
}

// Run the migration
migrateIssueTimelines();
