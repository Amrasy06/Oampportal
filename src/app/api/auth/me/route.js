import { NextResponse } from 'next/server';
import { getUserFromRequest } from '@/lib/rbac';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  let branding = null;
  if (user.role === 'infra_admin' && user.providerId) {
    const provider = await prisma.infraProvider.findUnique({ where: { id: user.providerId } });
    if (provider) {
      branding = {
        logoUrl: provider.logoUrl,
        primaryColor: provider.primaryColor,
        secondaryColor: provider.secondaryColor,
        providerName: provider.name,
      };
    }
  } else if (user.role === 'rsp_admin' && user.rspId) {
    const rsp = await prisma.rSP.findUnique({
      where: { id: user.rspId },
      include: { provider: true },
    });
    if (rsp) {
      branding = {
        logoUrl: rsp.logoUrl,
        primaryColor: rsp.primaryColor,
        secondaryColor: rsp.secondaryColor,
        providerName: rsp.isWhiteLabel ? rsp.name : rsp.provider.name,
        rspName: rsp.name,
        isWhiteLabel: rsp.isWhiteLabel,
      };
    }
  } else if (user.role === 'installer' && user.providerId) {
    const provider = await prisma.infraProvider.findUnique({ where: { id: user.providerId } });
    if (provider) {
      branding = {
        logoUrl: provider.logoUrl,
        primaryColor: provider.primaryColor,
        secondaryColor: provider.secondaryColor,
        providerName: provider.name,
      };
    }
  }

  return NextResponse.json({ user, branding });
}
