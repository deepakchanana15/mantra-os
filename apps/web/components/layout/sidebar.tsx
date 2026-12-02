"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_BOTTOM, NAV_GROUPS, NAV_TOP } from "./nav-config";
import { OrgSwitcher, type OrgSwitcherOrg } from "./org-switcher";

const COLLAPSED_GROUPS_KEY = "mantraos_sidebar_collapsed_groups";

/** Dispatched by Topbar's hamburger button — same window-event pattern as OPEN_COMMAND_PALETTE_EVENT. */
export const TOGGLE_SIDEBAR_EVENT = "mantraos:toggle-sidebar";

function NavLink({ href, label, icon: Icon }: { href: string; label: string; icon: React.ComponentType<{ className?: string }> }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-secondary hover:text-foreground",
        active && "bg-accent-tint text-accent",
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0 text-faint", active && "text-accent-hover")} />
      {label}
    </Link>
  );
}

export function Sidebar({ currentOrg, organizations }: { currentOrg: OrgSwitcherOrg; organizations: OrgSwitcherOrg[] }) {
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    try {
      const stored = localStorage.getItem(COLLAPSED_GROUPS_KEY);
      if (stored) setCollapsedGroups(new Set(JSON.parse(stored)));
    } catch {
      // localStorage can throw or be unavailable (private browsing, etc.) — default to all expanded.
    }
  }, []);

  // On phones this renders as an off-canvas drawer (see the `fixed` classes
  // below) — toggled by Topbar's hamburger button, and closed automatically
  // once a destination is picked, same as any mobile nav drawer.
  useEffect(() => {
    function handleToggle() {
      setMobileOpen((prev) => !prev);
    }
    window.addEventListener(TOGGLE_SIDEBAR_EVENT, handleToggle);
    return () => window.removeEventListener(TOGGLE_SIDEBAR_EVENT, handleToggle);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleGroup = (label: string) => {
    setCollapsedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      try {
        localStorage.setItem(COLLAPSED_GROUPS_KEY, JSON.stringify([...next]));
      } catch {
        // best-effort persistence only
      }
      return next;
    });
  };

  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-60 shrink-0 flex-col gap-1 overflow-hidden border-r border-border bg-surface p-3 transition-transform duration-200 lg:static lg:z-auto lg:h-screen lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex shrink-0 items-center gap-2">
          <div className="min-w-0 flex-1">
            <OrgSwitcher currentOrg={currentOrg} organizations={organizations} />
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="rounded-md p-1.5 text-faint hover:bg-surface-secondary hover:text-foreground lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

      <nav className="mt-2 flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto">
        <NavLink {...NAV_TOP} />

        {NAV_GROUPS.map((group) => {
          const isCollapsed = collapsedGroups.has(group.label);
          return (
            <div key={group.label} className="mt-3.5 flex flex-col gap-0.5">
              <button
                type="button"
                onClick={() => toggleGroup(group.label)}
                className="flex items-center justify-between rounded-md px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-faint transition-colors hover:text-muted-foreground"
              >
                {group.label}
                <ChevronRight className={cn("h-3 w-3 shrink-0 transition-transform", !isCollapsed && "rotate-90")} />
              </button>
              {!isCollapsed && group.items.map((item) => <NavLink key={item.href} {...item} />)}
            </div>
          );
        })}
      </nav>

      <div className="mt-auto flex shrink-0 flex-col gap-0.5 border-t border-border pt-2">
        <NavLink {...NAV_BOTTOM} />
      </div>
    </aside>
    </>
  );
}
