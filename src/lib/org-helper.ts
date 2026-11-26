import { getDb } from './db';

export interface DbOrg {
  id: string;
  name: string;
  plan: string;
  maxPrinters: number;
  createdAt: string;
  updatedAt: string;
}

export async function getOrCreateDefaultOrg(): Promise<DbOrg> {
  const sql = getDb();
  
  // Try to find the first organization
  const orgs = (await sql`
    SELECT id, name, plan, "maxPrinters", "createdAt", "updatedAt"
    FROM organizations
    ORDER BY "createdAt" ASC
    LIMIT 1
  `) as DbOrg[];

  if (orgs.length > 0) {
    return orgs[0];
  }

  // Generate uuid for new org
  const newId = crypto.randomUUID();
  const created = (await sql`
    INSERT INTO organizations (id, name, plan, "maxPrinters", "createdAt", "updatedAt")
    VALUES (${newId}, 'MatchLabel Workspace', 'FREE', 2, NOW(), NOW())
    RETURNING id, name, plan, "maxPrinters", "createdAt", "updatedAt"
  `) as DbOrg[];

  return created[0];
}
