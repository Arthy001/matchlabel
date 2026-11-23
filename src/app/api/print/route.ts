import { NextRequest, NextResponse } from 'next/server';
import { PREBUILT_TEMPLATES } from '@/store/template-store';
import { DataInterpolator } from '@/lib/data-interpolator';
import { ZplCompiler } from '@/lib/zpl-compiler';

/**
 * MatchLabel Enterprise REST API
 * POST /api/print
 * Payload:
 * {
 *   "apiKey": "ML_KEY_...",
 *   "templateId": "tpl_cp30_rfid",
 *   "variables": { "TrackingNo": "TH88994820", "SKU": "CP30-TAG", "EPC_Hex": "E280116060000215985C0001" },
 *   "quantity": 1,
 *   "targetIp": "192.168.1.150",
 *   "targetPort": 9100
 * }
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { templateId = 'tpl_cp30_rfid', variables = {}, quantity = 1, targetIp = '192.168.1.150', targetPort = 9100 } = body;

    // Find template
    const prebuilt = PREBUILT_TEMPLATES.find((t) => t.id === templateId);
    if (!prebuilt) {
      return NextResponse.json({ error: `Template with ID '${templateId}' not found.` }, { status: 404 });
    }

    // Interpolate variables with payload
    const interpolatedTemplate = DataInterpolator.interpolateTemplate(
      prebuilt.template,
      variables,
      0
    );

    // Compile to ZPL-II
    const rawZpl = ZplCompiler.compile(interpolatedTemplate, { quantity });

    return NextResponse.json({
      success: true,
      jobId: `job_${Date.now()}`,
      template: prebuilt.name,
      quantity,
      zplStreamLength: rawZpl.length,
      zplCode: rawZpl,
      target: `${targetIp}:${targetPort}`,
      status: 'QUEUED_FOR_DISPATCH',
      timestamp: new Date().toISOString(),
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Internal Server Error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
