"use client";

import { Menu, Search } from "lucide-react";
import { NotificationsBell } from "./notifications-bell";
import { UserMenu } from "./user-menu";
import { OPEN_COMMAND_PALETTE_EVENT } from "./command-palette";
import { TOGGLE_SIDEBAR_EVENT } from "./sidebar";

export function Topbar({
  breadcrumb,
  userName,
  userEmail,
}: {
  breadcrumb: React.ReactNode;
  userName: string;
  userEmail: string;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <button
          onClick={() => window.dispatchEvent(new Event(TOGGLE_SIDEBAR_EVENT))}
          className="shrink-0 rounded-md p-1.5 text-muted-foreground hover:bg-surface-secondary hover:text-foreground lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="truncate text-sm text-muted-foreground">{breadcrumb}</div>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        <button
          onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT))}
          className="hidden cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5 text-xs text-faint hover:border-accent sm:flex sm:w-64"
        >
          <Search className="h-3.5 w-3.5" />
          Search or jump to...
          <span className="ml-auto rounded border border-border px-1 py-0.5 text-[10px]">⌘K</span>
        </button>
        <button
          onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE_EVENT))}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-surface-secondary hover:text-foreground sm:hidden"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </button>
        <NotificationsBell />
        <UserMenu name={userName} email={userEmail} />
      </div>
    </header>
  );
}
