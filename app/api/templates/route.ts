import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/auth.config';
import { connectToDatabase } from '@/lib/mongodb';
import type { ReportTemplate } from '@/lib/analytics-data';

// GET - Fetch all report templates
export async function GET(request: NextRequest) {
  console.log('🔥 GET /api/templates - Fetching report templates...');
  
  try {
    // Check authentication
    const session = await getServerSession(authConfig);
    if (!session) {
      console.log('❌ Unauthorized access to templates');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ User authenticated:', session.user?.name);

    // Connect to database
    console.log('🔗 Connecting to database...');
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    console.log('✅ Database connected');

    // Fetch templates from database
    const templatesCollection = db.collection('reportTemplates');
    const templates = await templatesCollection.find({}).sort({ createdAt: -1 }).toArray();

    console.log('📋 Found templates:', templates.length);

    // Transform MongoDB documents to match ReportTemplate interface
    const formattedTemplates: ReportTemplate[] = templates.map(template => {
      // Safely handle date conversion
      const safeDate = (dateValue: unknown, fallback: Date = new Date()) => {
        if (!dateValue) return fallback;
        const date = new Date(dateValue as string | number | Date);
        return isNaN(date.getTime()) ? fallback : date;
      };
      
      return {
        id: template._id.toString(),
        name: template.name || 'Unnamed Template',
        description: template.description || 'No description',
        category: template.category || 'operational',
        frequency: template.frequency || 'weekly',
        lastGenerated: safeDate(template.lastGenerated),
        nextScheduled: safeDate(template.nextScheduled, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
        isActive: template.isActive ?? true,
        recipients: template.recipients || [],
        format: template.format || 'pdf'
      };
    });

    return NextResponse.json({
      success: true,
      templates: formattedTemplates
    });

  } catch (error) {
    console.error('❌ Failed to fetch templates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch templates' },
      { status: 500 }
    );
  }
}

// POST - Create new report template
export async function POST(request: NextRequest) {
  console.log('🔥 POST /api/templates - Creating new template...');
  
  try {
    // Check authentication
    const session = await getServerSession(authConfig);
    if (!session) {
      console.log('❌ Unauthorized access to templates');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ User authenticated:', session.user?.name);

    const body = await request.json();
    const { name, description, category, frequency, recipients, format, isActive } = body;

    // Validate required fields
    if (!name || !description) {
      return NextResponse.json(
        { error: 'Name and description are required' },
        { status: 400 }
      );
    }

    // Connect to database
    console.log('🔗 Connecting to database...');
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    console.log('✅ Database connected');

    // Create template document
    const now = new Date();
    const nextScheduled = new Date();
    
    // Calculate next scheduled date based on frequency
    switch (frequency) {
      case 'daily':
        nextScheduled.setDate(nextScheduled.getDate() + 1);
        break;
      case 'weekly':
        nextScheduled.setDate(nextScheduled.getDate() + 7);
        break;
      case 'monthly':
        nextScheduled.setMonth(nextScheduled.getMonth() + 1);
        break;
      case 'quarterly':
        nextScheduled.setMonth(nextScheduled.getMonth() + 3);
        break;
      case 'annual':
        nextScheduled.setFullYear(nextScheduled.getFullYear() + 1);
        break;
      default:
        nextScheduled.setDate(nextScheduled.getDate() + 7); // Default to weekly
    }

    const templateDoc = {
      name,
      description,
      category: category || 'operational',
      frequency: frequency || 'weekly',
      recipients: recipients || [],
      format: format || 'pdf',
      isActive: isActive ?? true,
      lastGenerated: now,
      nextScheduled,
      createdAt: now,
      updatedAt: now,
      createdBy: session.user?.email || 'Unknown'
    };

    const templatesCollection = db.collection('reportTemplates');
    const result = await templatesCollection.insertOne(templateDoc);

    console.log('✅ Template created with ID:', result.insertedId);

    // Return the created template
    const createdTemplate: ReportTemplate = {
      id: result.insertedId.toString(),
      name,
      description,
      category: category || 'operational',
      frequency: frequency || 'weekly',
      recipients: recipients || [],
      format: format || 'pdf',
      isActive: isActive ?? true,
      lastGenerated: now,
      nextScheduled
    };

    return NextResponse.json({
      success: true,
      template: createdTemplate,
      message: 'Template created successfully'
    });

  } catch (error) {
    console.error('❌ Failed to create template:', error);
    return NextResponse.json(
      { error: 'Failed to create template' },
      { status: 500 }
    );
  }
}
