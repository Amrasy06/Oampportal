import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, getUserScope } from '@/lib/rbac';
import { hashPassword } from '@/lib/auth';

export async function GET() {
  const user = await getUserFromRequest();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { usersWhere } = getUserScope(user);
  if (usersWhere.id === -1) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    where: usersWhere,
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      providerId: true,
      rspId: true,
    },
    orderBy: { id: 'asc' },
  });

  const providers = await prisma.infraProvider.findMany({ select: { id: true, name: true } });
  const rsps = await prisma.rSP.findMany({ select: { id: true, name: true, providerId: true, isWhiteLabel: true } });

  return NextResponse.json({ users, providers, rsps });
}

export async function POST(request) {
  const actor = await getUserFromRequest();
  if (!actor) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const scope = getUserScope(actor);
  if (scope.usersWhere.id === -1) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const { email, password, name, role, providerId, rspId } = await request.json();

    if (!email || !password || !name || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate creation rules
    if (actor.role === 'nais') {
      // NAIS can create any role, must provide providerId for non-nais roles
      if (role !== 'nais' && !providerId) {
        return NextResponse.json({ error: 'providerId required for non-NAIS users' }, { status: 400 });
      }
      if (role === 'rsp_admin' && !rspId) {
        return NextResponse.json({ error: 'rspId required for RSP admin' }, { status: 400 });
      }
    } else if (actor.role === 'infra_admin') {
      // Infra Admin can only create rsp_admin and installer under their provider
      if (!['rsp_admin', 'installer'].includes(role)) {
        return NextResponse.json({ error: 'Can only create RSP admin or installer' }, { status: 403 });
      }
      if (!providerId) providerId = actor.providerId;
      if (providerId !== actor.providerId) {
        return NextResponse.json({ error: 'Can only create users under your provider' }, { status: 403 });
      }
      if (role === 'rsp_admin' && !rspId) {
        return NextResponse.json({ error: 'rspId required for RSP admin' }, { status: 400 });
      }
      if (rspId) {
        const rsp = await prisma.rSP.findUnique({ where: { id: rspId } });
        if (!rsp || rsp.providerId !== actor.providerId) {
          return NextResponse.json({ error: 'Invalid RSP for your provider' }, { status: 403 });
        }
      }
    } else if (actor.role === 'rsp_admin') {
      // RSP Admin can only create installers under their RSP
      if (role !== 'installer') {
        return NextResponse.json({ error: 'Can only create installers' }, { status: 403 });
      }
      if (!providerId) providerId = actor.providerId;
      if (providerId !== actor.providerId) {
        return NextResponse.json({ error: 'Invalid provider' }, { status: 403 });
      }
      if (!rspId) rspId = actor.rspId;
      if (rspId !== actor.rspId) {
        return NextResponse.json({ error: 'Can only create installers under your RSP' }, { status: 403 });
      }
    } else {
      return NextResponse.json({ error: 'Your role cannot create users' }, { status: 403 });
    }

    // Check email uniqueness
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'Email already in use' }, { status: 409 });
    }

    const hashed = await hashPassword(password);
    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashed,
        name,
        role,
        providerId: providerId || null,
        rspId: rspId || null,
      },
      select: { id: true, email: true, name: true, role: true, providerId: true, rspId: true },
    });

    return NextResponse.json({ user: newUser }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
