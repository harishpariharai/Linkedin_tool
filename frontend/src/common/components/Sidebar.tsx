"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { NAV_ITEMS, NAV_SECONDARY, type NavItem } from "@/common/constants/navigation";
import { cn } from "@/common/utils/cn";
import { buildQueue, QUEUE_COLUMNS } from "@/common/utils/queue";
import { APP_NAME } from "@/config/app.config";
import { useLeads } from "@/store/LeadsProvider";

/** Fixed menu on wide screens. On phones and tablets, a top bar with a menu that slides in. */
export function Sidebar() {
  const menu = useRef<HTMLDialogElement>(null);
  const closeMenu = () => menu.current?.close();
  useEffect(() => {
    // An open menu would block the page after the screen gets wide, e.g. when a tablet is turned
    const wide = window.matchMedia("(width >= 64rem)");
    const close = () => menu.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const pathname = usePathname();
  const stage = useSearchParams().get("stage");
  const { leads, syncedAt } = useLeads();
  const queue = syncedAt ? buildQueue(leads, syncedAt) : [];
  const current = pathname === "/queue" && stage ? `/queue?stage=${stage}` : pathname;

  const renderItem = ({ label, href, nested }: NavItem, count?: number) => {
    const active = current === href;
    return (
      <Link
        key={href}
        href={href}
        onClick={closeMenu}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-11 shrink-0 items-center justify-between rounded-lg px-3 whitespace-nowrap lg:min-h-9",
          nested ? "pl-7 text-[13px] lg:min-h-8" : "text-sm",
          active ? "bg-brand-soft font-semibold text-brand-dark" : "text-body hover:bg-subtle hover:text-ink",
        )}
      >
        {label}
        {count !== undefined && syncedAt && (
          <span className="ml-2 rounded-[10px] bg-subtle px-1.5 py-0.5 text-[11px] font-semibold text-body">{count}</span>
        )}
      </Link>
    );
  };

  const counts: Record<string, number> = {
    "/queue": queue.filter((entry) => entry.due !== null && entry.due >= 0).length,
    "/leads": leads.length,
    "/leads/unassigned": leads.filter((lead) => !lead.owner).length,
  };

  const logo = (
    <div className="flex items-center gap-2.5 px-2">
      <span aria-hidden className="flex size-7.5 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">
        {APP_NAME[0]}
      </span>
      <span className="text-[15px] font-bold">{APP_NAME}</span>
    </div>
  );
  const nav = (
    <nav aria-label="Main" className="flex flex-col gap-0.5">
      {NAV_ITEMS.map((item) => renderItem(item, counts[item.href]))}
      <div className="px-3 pt-3.5 pb-1 text-[11px] font-semibold tracking-wider text-muted uppercase">Follow-ups</div>
      {QUEUE_COLUMNS.map(({ id, title }) =>
        renderItem({ label: title, href: `/queue?stage=${id}`, nested: true }, queue.filter((e) => e.column === id).length),
      )}
      <div className="my-2.5 h-px shrink-0 bg-line" />
      {NAV_SECONDARY.map((item) => renderItem(item))}
    </nav>
  );

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between border-b border-line bg-white px-2 md:px-6 lg:hidden">
        {logo}
        <button type="button" aria-haspopup="dialog" className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-subtle" onClick={() => menu.current?.showModal()}>
          <span aria-hidden className="flex w-4.5 flex-col gap-1 *:h-0.5 *:rounded-full *:bg-ink"><span /><span /><span /></span>
          Menu
        </button>
      </header>
      <dialog
        ref={menu}
        aria-label="Menu"
        className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-y-auto overscroll-contain bg-white px-3.5 py-3 text-ink backdrop:bg-ink/40"
        onClick={(event) => event.target === event.currentTarget && closeMenu()}
      >
        <div className="mb-3 flex items-center justify-between">
          {logo}
          <button type="button" aria-label="Close menu" className="size-11 rounded-lg text-lg hover:bg-subtle" onClick={closeMenu}>✕</button>
        </div>
        {nav}
      </dialog>
      <aside className="flex w-60 shrink-0 flex-col gap-4 border-r border-line bg-white px-3.5 py-5 max-lg:hidden">
        {logo}
        {nav}
      </aside>
    </>
  );
}
