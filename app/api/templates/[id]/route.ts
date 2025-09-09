import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/auth.config';
import { connectToDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import type { ReportTemplate } from '@/lib/analytics-data';

// PUT - Update existing report template
export async function PUT(
  request: NextRequest,
  context: Promise<{ params: { id: string } }>
) {
  const { params } = await context;
  console.log('🔥 PUT /api/templates/[id] - Updating template:', params.id);
  
  try {
    // Check authentication
    const session = await getServerSession(authConfig);
    if (!session) {
      console.log('❌ Unauthorized access to templates');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ User authenticated:', session.user?.name);

    const body = await request.json();
    const updates = body;

    // Validate template ID
    if (!ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: 'Invalid template ID' },
        { status: 400 }
      );
    }

    // Connect to database
    console.log('🔗 Connecting to database...');
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    console.log('✅ Database connected');

    const templatesCollection = db.collection('reportTemplates');
    
    // Check if template exists
    const existingTemplate = await templatesCollection.findOne({ _id: new ObjectId(params.id) });
    if (!existingTemplate) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    // Prepare update document  
    const updateDoc: Record<string, unknown> = {
      ...updates,
      updatedAt: new Date(),
      updatedBy: session.user?.email || 'Unknown'
    };

    // Remove readonly fields that shouldn't be updated
    delete updateDoc.id;
    delete updateDoc._id;
    delete updateDoc.createdAt;
    delete updateDoc.createdBy;

    // If frequency is being updated, recalculate next scheduled date
    if (updates.frequency) {
      const nextScheduled = new Date();
      
      switch (updates.frequency) {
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
      
      updateDoc.nextScheduled = nextScheduled;
    }

    // Update the template
    const result = await templatesCollection.updateOne(
      { _id: new ObjectId(params.id) },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    console.log('✅ Template updated successfully');

    // Fetch and return updated template
    const updatedTemplate = await templatesCollection.findOne({ _id: new ObjectId(params.id) });
    
    if (!updatedTemplate) {
      return NextResponse.json(
        { error: 'Template not found after update' },
        { status: 404 }
      );
    }
    
    // Safely handle date conversion
    const safeDate = (dateValue: unknown, fallback: Date = new Date()) => {
      if (!dateValue) return fallback;
      const date = new Date(dateValue as string | number | Date);
      return isNaN(date.getTime()) ? fallback : date;
    };
    
    const formattedTemplate: ReportTemplate = {
      id: updatedTemplate._id.toString(),
      name: updatedTemplate.name || 'Unnamed Template',
      description: updatedTemplate.description || 'No description',
      category: updatedTemplate.category || 'operational',
      frequency: updatedTemplate.frequency || 'weekly',
      lastGenerated: safeDate(updatedTemplate.lastGenerated),
      nextScheduled: safeDate(updatedTemplate.nextScheduled, new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)),
      isActive: updatedTemplate.isActive ?? true,
      recipients: updatedTemplate.recipients || [],
      format: updatedTemplate.format || 'pdf'
    };

    return NextResponse.json({
      success: true,
      template: formattedTemplate,
      message: 'Template updated successfully'
    });

  } catch (error) {
    console.error('❌ Failed to update template:', error);
    return NextResponse.json(
      { error: 'Failed to update template' },
      { status: 500 }
    );
  }
}

// DELETE - Delete report template
export async function DELETE(
  request: NextRequest,
  context: Promise<{ params: { id: string } }>
) {
  const { params } = await context;
  console.log('🔥 DELETE /api/templates/[id] - Deleting template:', params.id);
  
  try {
    // Check authentication
    const session = await getServerSession(authConfig);
    if (!session) {
      console.log('❌ Unauthorized access to templates');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ User authenticated:', session.user?.name);

    // Validate template ID
    if (!ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { error: 'Invalid template ID' },
        { status: 400 }
      );
    }

    // Connect to database
    console.log('🔗 Connecting to database...');
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    console.log('✅ Database connected');

    const templatesCollection = db.collection('reportTemplates');
    
    // Check if template exists before deletion
    const existingTemplate = await templatesCollection.findOne({ _id: new ObjectId(params.id) });
    if (!existingTemplate) {
      return NextResponse.json(
        { error: 'Template not found' },
        { status: 404 }
      );
    }

    // Delete the template
    const result = await templatesCollection.deleteOne({ _id: new ObjectId(params.id) });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Template not found or already deleted' },
        { status: 404 }
      );
    }

    console.log('✅ Template deleted successfully:', existingTemplate.name);

    return NextResponse.json({
      success: true,
      message: 'Template deleted successfully',
      deletedTemplate: {
        id: existingTemplate._id.toString(),
        name: existingTemplate.name
      }
    });

  } catch (error) {
    console.error('❌ Failed to delete template:', error);
    return NextResponse.json(
      { error: 'Failed to delete template' },
      { status: 500 }
    );
  }
}
