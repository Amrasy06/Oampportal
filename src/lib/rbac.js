import { cookies } from 'next/headers';
import { verifyToken } from './auth';
import { prisma } from './prisma';

export async function getUserFromRequest() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function getTenantFilter(user) {
  if (!user) return {};
  if (user.role === 'nais') return {};
  const filter = {};
  if (user.providerId) filter.providerId = user.providerId;
  if (user.role === 'rsp_admin' && user.rspId) filter.rspId = user.rspId;
  if (user.role === 'installer') {
    if (user.providerId) filter.providerId = user.providerId;
  }
  return filter;
}

export function getScheduleFilter(user) {
  if (!user) return {};
  if (user.role === 'nais') return {};
  if (user.role === 'installer') {
    return { assignedTo: user.id };
  }
  if (user.role === 'rsp_admin') {
    return {
      registration: {
        rspId: user.rspId,
        providerId: user.providerId,
      },
    };
  }
  if (user.providerId) {
    return { registration: { providerId: user.providerId } };
  }
  return {};
}

export function requireRole(allowedRoles) {
  return function (user) {
    if (!user) return false;
    return allowedRoles.includes(user.role);
  };
}

export const canManageUsers = requireRole(['nais', 'infra_admin', 'rsp_admin']);

export function buildPrismaWhere(user, extra = {}) {
  const filter = getTenantFilter(user);
  return { ...filter, ...extra };
}

export function getUserScope(user) {
  if (!user) return { usersWhere: { id: -1 }, message: 'No auth' };
  if (user.role === 'nais') {
    return { usersWhere: {}, message: 'Full access' };
  }
  if (user.role === 'infra_admin') {
    return {
      usersWhere: { providerId: user.providerId, role: { in: ['rsp_admin', 'installer'] } },
      allowedRoles: ['rsp_admin', 'installer'],
      providerId: user.providerId,
      message: 'Can manage RSPs and installers under their provider',
    };
  }
  if (user.role === 'rsp_admin') {
    return {
      usersWhere: { providerId: user.providerId, rspId: user.rspId, role: 'installer' },
      allowedRoles: ['installer'],
      providerId: user.providerId,
      rspId: user.rspId,
      message: 'Can only manage installers under their RSP',
    };
  }
  return { usersWhere: { id: -1 }, message: 'No permission' };
}
