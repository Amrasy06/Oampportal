import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';

export async function GET() {
  const providers = await prisma.infraProvider.findMany({
    include: {
      rsps: {
        select: {
          id: true,
          name: true,
          slug: true,
          primaryColor: true,
          secondaryColor: true,
          logoUrl: true,
          isWhiteLabel: true,
        },
      },
    },
  });

  const mapped = providers.map(p => ({
    ...p,
    emailDomains: [p.slug.toLowerCase().replace(/\s+/g, '')],
  }));

  return NextResponse.json({ providers: mapped });
}
