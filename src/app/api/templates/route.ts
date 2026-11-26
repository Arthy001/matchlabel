import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getOrCreateDefaultOrg } from '@/lib/org-helper';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const org = await getOrCreateDefaultOrg();
    const sql = getDb();

    const templates = await sql`
      SELECT 
        id, 
        name, 
        description, 
        width, 
        height, 
        dpi, 
        gap, 
        "elementsJson", 
        "rfidConfigJson", 
        version,
        "isArchived",
        "createdAt", 
        "updatedAt"
      FROM label_templates
      WHERE "organizationId" = ${org.id} AND "isArchived" = false
      ORDER BY "updatedAt" DESC
    `;

    return NextResponse.json({
      success: true,
      templates,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Failed to fetch cloud templates:', message);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch templates from cloud database', details: message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const org = await getOrCreateDefaultOrg();
    const sql = getDb();
    const body = await req.json();
    const {
      id,
      name,
      description = '',
      width,
      height,
      dpi = 203,
      gap = 3.0,
      elementsJson,
      rfidConfigJson = null,
    } = body;

    if (!name || !elementsJson || width === undefined || height === undefined) {
      return NextResponse.json(
        { success: false, error: 'Missing required template fields' },
        { status: 400 }
      );
    }

    const elementsStr = typeof elementsJson === 'string' ? elementsJson : JSON.stringify(elementsJson);
    const rfidStr = rfidConfigJson ? (typeof rfidConfigJson === 'string' ? rfidConfigJson : JSON.stringify(rfidConfigJson)) : null;

    if (id) {
      // Check if existing template
      const existing = await sql`
        SELECT id, version FROM label_templates WHERE id = ${id} AND "organizationId" = ${org.id} LIMIT 1
      `;

      if (existing.length > 0) {
        const nextVersion = (existing[0].version || 1) + 1;
        const updated = await sql`
          UPDATE label_templates
          SET 
            name = ${name},
            description = ${description},
            width = ${Number(width)},
            height = ${Number(height)},
            dpi = ${Number(dpi)},
            gap = ${Number(gap)},
            "elementsJson" = ${elementsStr}::jsonb,
            "rfidConfigJson" = ${rfidStr ? sql`${rfidStr}::jsonb` : null},
            version = ${nextVersion},
            "updatedAt" = NOW()
          WHERE id = ${id}
          RETURNING *
        `;

        return NextResponse.json({
          success: true,
          template: updated[0],
          action: 'updated',
        });
      }
    }

    // Create new template
    const newId = id || crypto.randomUUID();
    const created = await sql`
      INSERT INTO label_templates (
        id, "organizationId", name, description, width, height, dpi, gap,
        "elementsJson", "rfidConfigJson", version, "isArchived", "createdAt", "updatedAt"
      ) VALUES (
        ${newId}, ${org.id}, ${name}, ${description}, 
        ${Number(width)}, ${Number(height)}, ${Number(dpi)}, ${Number(gap)},
        ${elementsStr}::jsonb, 
        ${rfidStr ? sql`${rfidStr}::jsonb` : null}, 
        1, false, NOW(), NOW()
      )
      RETURNING *
    `;

    return NextResponse.json({
      success: true,
      template: created[0],
      action: 'created',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Failed to save cloud template:', message);
    return NextResponse.json(
      { success: false, error: 'Failed to save template to cloud database', details: message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Template ID is required' },
        { status: 400 }
      );
    }

    const org = await getOrCreateDefaultOrg();
    const sql = getDb();

    // Soft delete (archive)
    await sql`
      UPDATE label_templates
      SET "isArchived" = true, "updatedAt" = NOW()
      WHERE id = ${id} AND "organizationId" = ${org.id}
    `;

    return NextResponse.json({
      success: true,
      message: 'Template deleted successfully',
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Failed to delete cloud template:', message);
    return NextResponse.json(
      { success: false, error: 'Failed to delete template from cloud database', details: message },
      { status: 500 }
    );
  }
}
