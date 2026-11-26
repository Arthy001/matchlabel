import { prisma } from './db';

export async function getOrCreateDefaultOrg() {
  let org = await prisma.organization.findFirst({
    orderBy: { createdAt: 'asc' },
  });

  if (!org) {
    org = await prisma.organization.create({
      data: {
        name: 'MatchLabel Workspace',
        plan: 'FREE',
        maxPrinters: 2,
      },
    });
  }

  return org;
}
