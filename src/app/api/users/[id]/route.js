import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { getUserFromRequest, getUserScope } from '@/lib/rbac';
import { hashPassword } from '@/lib/auth';

export async function PUT(request, { params }) {
  const actor = await getUserFromRequest();
  if (!actor) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const scope = getUserScope(actor);
  if (scope.usersWhere.id === -1) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const id = parseInt(params.id);
    const target = await prisma.user.findUnique({ where: { id } });
    if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (actor.role === 'infra_admin') {
      if (target.providerId !== actor.providerId) {
        return NextResponse.json({ error: 'Can only manage users under your provider' }, { status: 403 });
      }
      if (target.role === 'nais' || target.role === 'infra_admin') {
        return NextResponse.json({ error: 'Cannot manage this user' }, { status: 403 });
      }
    } else if (actor.role === 'rsp_admin') {
      if (target.rspId !== actor.rspId || target.providerId !== actor.providerId) {
        return NextResponse.json({ error: 'Can only manage installers under your RSP' }, { status: 403 });
      }
    }

    const { email, password, name, role, rspId } = await request.json();

    const data = {};
    if (email) data.email = email;
    if (name) data.name = name;
    if (password) data.password = await hashPassword(password);

    if (actor.role === 'nais') {
      if (role) data.role = role;
      if (rspId !== undefined) data.rspId = rspId;
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: { id: true, email: true, name: true, role: true, providerId: true, rspId: true },
    });

    return NextResponse.json({ user: updated });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const actor = await getUserFromRequest();
  if (!actor) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const scope = getUserScope(actor);
  if (scope.usersWhere.id === -1) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const id = parseInt(params.id);
  const target = await prisma.user.findUnique({ where: { id } });
  if (!target) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  if (actor.role === 'infra_admin') {
    if (target.providerId !== actor.providerId) {
      return NextResponse.json({ error: 'Can only manage users under your provider' }, { status: 403 });
    }
    if (target.role === 'nais' || target.role === 'infra_admin') {
      return NextResponse.json({ error: 'Cannot delete this user' }, { status: 403 });
    }
  } else if (actor.role === 'rsp_admin') {
    if (target.rspId !== actor.rspId || target.providerId !== actor.providerId) {
      return NextResponse.json({ error: 'Can only manage installers under your RSP' }, { status: 403 });
    }
  }

  if (actor.id === id) {
    return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 });
  }

  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
