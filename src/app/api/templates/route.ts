import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getOrCreateDefaultOrg } from '@/lib/org-helper';
import { Prisma } from '@/generated/prisma/client';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const org = await getOrCreateDefaultOrg();
    const templates = await prisma.labelTemplate.findMany({
      where: {
        organizationId: org.id,
        isArchived: false,
      },
      orderBy: { updatedAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      templates,
    });
  } catch (err) {
    console.error('Failed to fetch cloud templates:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch templates from cloud database' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const org = await getOrCreateDefaultOrg();
    const body = await req.json();
    const {
      id,
      name,
      description,
      width,
      height,
      dpi = 203,
      gap = 3.0,
      elementsJson,
      rfidConfigJson,
    } = body;

    if (!name || !elementsJson || width === undefined || height === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required template fields' },
        { status: 400 }
      );
    }

    if (id) {
      // Check if existing template
      const existing = await prisma.labelTemplate.findUnique({
        where: { id },
      });

      if (existing) {
        const updated = await prisma.labelTemplate.update({
          where: { id },
          data: {
            name,
            description,
            width: Number(width),
            height: Number(height),
            dpi: Number(dpi),
            gap: Number(gap),
            elementsJson: elementsJson as Prisma.InputJsonValue,
            rfidConfigJson: rfidConfigJson ? (rfidConfigJson as Prisma.InputJsonValue) : Prisma.JsonNull,
            version: { increment: 1 },
          },
        });

        return NextResponse.json({
          success: true,
          template: updated,
          action: 'updated',
        });
      }
    }

    // Create new template
    const created = await prisma.labelTemplate.create({
      data: {
        organizationId: org.id,
        name,
        description,
        width: Number(width),
        height: Number(height),
        dpi: Number(dpi),
        gap: Number(gap),
        elementsJson: elementsJson as Prisma.InputJsonValue,
        rfidConfigJson: rfidConfigJson ? (rfidConfigJson as Prisma.InputJsonValue) : Prisma.JsonNull,
        version: 1,
      },
    });

    return NextResponse.json({
      success: true,
      template: created,
      action: 'created',
    });
  } catch (err) {
    console.error('Failed to save cloud template:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to save template to cloud database' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Missing template ID' }, { status: 400 });
    }

    await prisma.labelTemplate.update({
      where: { id },
      data: { isArchived: true },
    });

    return NextResponse.json({ success: true, message: 'Template removed from cloud' });
  } catch (err) {
    console.error('Failed to archive template:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to delete template from cloud database' },
      { status: 500 }
    );
  }
}
