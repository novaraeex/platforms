import { getAllSubdomains } from '@/lib/subdomains';
import type { Metadata } from 'next';
import { AuthenticatedAdmin } from './authenticated-admin';
import { rootDomain } from '@/lib/utils';

export const metadata: Metadata = {
  title: `Admin Dashboard | ${rootDomain}`,
  description: `Manage subdomains for ${rootDomain}`
};

export default async function AdminPage() {
  const tenants = await getAllSubdomains();

  return <AuthenticatedAdmin tenants={tenants} />;
}
