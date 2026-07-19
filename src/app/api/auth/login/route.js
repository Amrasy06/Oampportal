import { prisma } from '@/lib/prisma';
import { verifyPassword, signToken } from '@/lib/auth';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.password);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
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

    const token = signToken({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      providerId: user.providerId,
      rspId: user.rspId,
    });

    const cookieStore = await cookies();
    cookieStore.set('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        providerId: user.providerId,
        rspId: user.rspId,
      },
      branding,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete('token');
  return NextResponse.json({ success: true });
}
