'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { deleteSubdomainAction } from '@/app/actions';
import { rootDomain, protocol } from '@/lib/utils';
import { useAuth } from '@/components/auth/auth-provider';

type Tenant = {
  subdomain: string;
  emoji: string;
  createdAt: number;
};

type DeleteState = {
  error?: string;
  success?: string;
};

function DashboardHeader() {
  const { user, signOut } = useAuth();

  return (
    <div className="flex justify-between items-center mb-12">
      <div>
        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight text-[#F6F1E8] mb-4" style={{ fontFamily: "var(--font-display)" }}>
          Admin
          <br />
          <em className="not-italic text-[#C4622D]">Dashboard</em>
        </h1>
        <p className="text-lg text-[#8C8880] max-w-xl leading-relaxed">
          Manage Foliocraft portfolios and monitor usage
        </p>
      </div>
      <div className="flex flex-col items-end gap-4">
        <Link
          href={`${protocol}://${rootDomain}`}
          className="text-sm text-[#8C8880] hover:text-[#F6F1E8] transition-colors"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {rootDomain} →
        </Link>
        <div className="flex items-center gap-3">
          <div className="text-sm text-[#8C8880]">
            {user?.email}
          </div>
          <button
            onClick={signOut}
            className="bg-white/6 hover:bg-white/10 border border-white/12 hover:border-white/20 text-[#F6F1E8] px-4 py-2 rounded-xl transition-all text-sm"
          >
            Sign Out →
          </button>
        </div>
      </div>
    </div>
  );
}

function TenantGrid({
  tenants,
  action,
  isPending
}: {
  tenants: Tenant[];
  action: (formData: FormData) => void;
  isPending: boolean;
}) {
  if (tenants.length === 0) {
    return (
      <div className="bg-white/6 border border-white/8 rounded-2xl p-8 text-center">
        <p className="text-[#8C8880]">No subdomains have been created yet.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-px bg-white/8 rounded-2xl overflow-hidden border border-white/8">
      {tenants.map((tenant) => (
        <div
          key={tenant.subdomain}
          className="bg-[#0C0C0A] p-7 hover:bg-[#141412] transition-colors group"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-[#F6F1E8]">{tenant.subdomain}</h3>
            <form action={action}>
              <input
                type="hidden"
                name="subdomain"
                value={tenant.subdomain}
              />
              <button
                type="submit"
                disabled={isPending}
                className="text-[#8C8880] hover:text-red-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPending ? (
                  <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span className="text-lg">×</span>
                )}
              </button>
            </form>
          </div>
          <div className="flex items-center justify-between mb-4">
            <div className="text-4xl">{tenant.emoji}</div>
            <div className="text-sm text-[#8C8880]">
              Created: {new Date(tenant.createdAt).toLocaleDateString()}
            </div>
          </div>
          <div>
            <a
              href={`${protocol}://${tenant.subdomain}.${rootDomain}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C4622D] hover:text-[#D4723D] transition-colors text-sm"
            >
              Visit subdomain →
            </a>
          </div>
        </div>
      ))}
    </div>
  );
}

function StatsCards({ tenants }: { tenants: Tenant[] }) {
  const totalPortfolios = tenants.length;
  const recentPortfolios = tenants.filter(t => 
    new Date(t.createdAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000
  ).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-white/8 rounded-2xl overflow-hidden border border-white/8 mb-12">
      <div className="bg-[#0C0C0A] p-7 hover:bg-[#141412] transition-colors group">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-[#8C8880]">Total Portfolios</span>
          <span className="text-2xl grayscale group-hover:grayscale-0 transition-all">🌐</span>
        </div>
        <div className="text-3xl font-bold text-[#F6F1E8] mb-2">{totalPortfolios}</div>
        <p className="text-xs text-[#8C8880]">
          Active portfolios
        </p>
      </div>
      
      <div className="bg-[#0C0C0A] p-7 hover:bg-[#141412] transition-colors group">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-[#8C8880]">Recent Signups</span>
          <span className="text-2xl grayscale group-hover:grayscale-0 transition-all">👥</span>
        </div>
        <div className="text-3xl font-bold text-[#F6F1E8] mb-2">{recentPortfolios}</div>
        <p className="text-xs text-[#8C8880]">
          Last 7 days
        </p>
      </div>
      
      <div className="bg-[#0C0C0A] p-7 hover:bg-[#141412] transition-colors group">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-[#8C8880]">Themes Used</span>
          <span className="text-2xl grayscale group-hover:grayscale-0 transition-all">📊</span>
        </div>
        <div className="text-3xl font-bold text-[#F6F1E8] mb-2">3</div>
        <p className="text-xs text-[#8C8880]">
          Available themes
        </p>
      </div>
    </div>
  );
}

export function AdminDashboard({ tenants }: { tenants: Tenant[] }) {
  const [state, action, isPending] = useActionState<DeleteState, FormData>(
    deleteSubdomainAction,
    {}
  );

  return (
    <div className="min-h-screen bg-[#0C0C0A] px-6 pt-24 pb-16 overflow-hidden">
      {/* Background grain + radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 20%, rgba(196,98,45,0.12) 0%, transparent 70%)",
        }}
      />

      {/* Horizontal rule decorations */}
      <div className="absolute top-1/3 left-0 right-0 h-px bg-white/4" />

      <div className="relative max-w-4xl mx-auto w-full">
        {/* Eyebrow */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-[#C4622D]" />
          <span
            className="text-xs tracking-widest uppercase text-[#C4622D]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            Admin Panel
          </span>
        </div>

        <DashboardHeader />
        <StatsCards tenants={tenants} />
        
        {/* Section header for portfolios */}
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-[#C4622D]" />
          <span
            className="text-xs tracking-widest uppercase text-[#C4622D]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            All Portfolios
          </span>
        </div>

        <TenantGrid tenants={tenants} action={action} isPending={isPending} />

        {state.error && (
          <div className="fixed bottom-4 right-4 bg-red-400/10 border border-red-400/30 text-red-400 px-4 py-3 rounded-xl shadow-lg">
            {state.error}
          </div>
        )}

        {state.success && (
          <div className="fixed bottom-4 right-4 bg-emerald-400/10 border border-emerald-400/30 text-emerald-400 px-4 py-3 rounded-xl shadow-lg">
            {state.success}
          </div>
        )}
      </div>
    </div>
  );
}
