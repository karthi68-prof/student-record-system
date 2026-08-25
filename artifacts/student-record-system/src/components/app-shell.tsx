import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'wouter';
import { BarChart3, BookOpen, ChevronRight, Menu, Plus, Search, Settings2, Users, X } from 'lucide-react';

type AppShellProps = { children: ReactNode };

const navigation = [
  { href: '/', label: 'Overview', icon: BarChart3 },
  { href: '/students', label: 'Students', icon: Users },
];

export function AppShell({ children }: AppShellProps) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="noise min-h-[100dvh] bg-background text-foreground">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[252px] flex-col bg-sidebar text-sidebar-foreground shadow-[12px_0_35px_rgba(25,45,67,.08)] transition-transform duration-300 md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-[86px] items-center justify-between border-b border-sidebar-border px-7">
          <Link href="/" data-testid="link-brand" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent text-sidebar-primary-foreground shadow-[0_6px_16px_rgba(245,194,75,.2)]"><BookOpen size={19} strokeWidth={2.4} /></span>
            <span>
              <span className="block font-serif text-[19px] font-bold tracking-[-.03em]">commonroom</span>
              <span className="font-mono text-[9px] uppercase tracking-[.22em] text-sidebar-foreground/55">academic ops</span>
            </span>
          </Link>
          <button type="button" aria-label="Close menu" data-testid="button-close-menu" onClick={() => setMobileOpen(false)} className="rounded-lg p-2 text-sidebar-foreground/70 hover:bg-sidebar-accent md:hidden"><X size={18} /></button>
        </div>
        <div className="px-4 pt-8">
          <p className="px-3 pb-3 font-mono text-[10px] uppercase tracking-[.2em] text-sidebar-foreground/40">Workspace</p>
          <nav className="space-y-1">
            {navigation.map(({ href, label, icon: Icon }) => {
              const active = href === '/' ? location === '/' : location.startsWith(href);
              return (
                <Link key={href} href={href} data-testid={`link-nav-${label.toLowerCase()}`} onClick={() => setMobileOpen(false)} className={`group flex items-center justify-between rounded-xl px-3 py-3 text-[14px] font-semibold ${active ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-[0_8px_20px_rgba(245,194,75,.13)]' : 'text-sidebar-foreground/65 hover:bg-sidebar-accent hover:text-sidebar-foreground'}`}>
                  <span className="flex items-center gap-3"><Icon size={17} strokeWidth={active ? 2.4 : 1.8} /><span>{label}</span></span>
                  {active && <ChevronRight size={14} />}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="mt-auto px-6 pb-7">
          <div className="mb-6 rounded-2xl border border-sidebar-border bg-sidebar-accent/55 p-4">
            <div className="mb-3 flex items-center justify-between"><span className="font-mono text-[10px] uppercase tracking-[.16em] text-sidebar-foreground/45">Term pulse</span><span className="h-2 w-2 rounded-full bg-[#9ad3be]" /></div>
            <p className="font-serif text-[20px] font-semibold leading-tight">Spring records<br />are in rhythm.</p>
            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-sidebar/70"><div className="h-full w-[78%] rounded-full bg-[#9ad3be]" /></div>
            <p className="mt-2 text-[11px] text-sidebar-foreground/45">78% of term check-ins complete</p>
          </div>
          <div className="flex items-center gap-3 border-t border-sidebar-border pt-5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d77a5f] font-serif text-sm font-bold text-sidebar">AR</div>
            <div className="min-w-0"><p className="truncate text-sm font-semibold">Avery Reed</p><p className="truncate text-[11px] text-sidebar-foreground/45">Registrar's office</p></div>
            <Settings2 size={16} className="ml-auto text-sidebar-foreground/40" />
          </div>
        </div>
      </aside>
      {mobileOpen && <button type="button" aria-label="Close navigation overlay" data-testid="button-overlay-menu" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-30 bg-sidebar/40 backdrop-blur-sm md:hidden" />}
      <div className="min-h-[100dvh] md:pl-[252px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-border/80 bg-background/90 px-5 backdrop-blur-md sm:px-8 lg:px-11">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open menu" data-testid="button-open-menu" onClick={() => setMobileOpen(true)} className="rounded-xl border border-border bg-card p-2.5 md:hidden"><Menu size={18} /></button>
            <div className="hidden items-center gap-2 text-[12px] text-muted-foreground sm:flex"><span>Registrar workspace</span><ChevronRight size={14} /><span className="font-semibold text-foreground">{location === '/' ? 'Overview' : 'Students'}</span></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/students" data-testid="link-global-search" className="flex items-center gap-2 rounded-xl border border-border/80 bg-card px-3 py-2 text-muted-foreground hover:border-primary/40 hover:text-foreground"><Search size={15} /><span className="hidden text-xs sm:inline">Quick find</span><span className="hidden rounded-md bg-muted px-1.5 py-0.5 font-mono text-[9px] sm:inline">⌘ K</span></Link>
            <Link href="/students" data-testid="link-add-student-header" className="flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2.5 text-xs font-bold text-primary-foreground shadow-[0_6px_14px_rgba(53,124,101,.18)] hover:-translate-y-px hover:bg-primary/90"><Plus size={15} /> <span className="hidden sm:inline">Add student</span></Link>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-10 lg:px-11">{children}</main>
      </div>
    </div>
  );
}