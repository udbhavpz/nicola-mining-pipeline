"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, AlertTriangle, FolderOpen, Download, Upload, Database } from "lucide-react";

const navItems = [
  { href: "/", label: "Pipeline", icon: Activity },
  { href: "/issues", label: "Issues", icon: AlertTriangle },
  { href: "/files", label: "Files", icon: FolderOpen },
  { href: "/exports", label: "Exports", icon: Download },
  { href: "/upload", label: "Upload", icon: Upload },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed top-0 left-0 h-full w-[240px] bg-surface border-r border-border flex flex-col z-50">
      {/* Logo / project header */}
      <div className="px-5 py-6 border-b border-border">
        <div className="flex items-center gap-2.5 mb-1">
          <Database className="w-5 h-5 text-accent-blue" />
          <span className="text-text-bright font-bold text-base tracking-tight">
            Nicola Mining
          </span>
        </div>
        <p className="text-text-muted text-xs pl-[30px]">Drill Hole Pipeline</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-accent-blue/10 text-accent-blue"
                      : "text-text-muted hover:text-foreground hover:bg-surface-hover"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-border">
        <p className="text-[10px] text-text-muted leading-tight">
          Carpenter AI
        </p>
        <p className="text-[10px] text-text-muted leading-tight">
          Pipeline v1.0 &middot; {new Date().toLocaleDateString()}
        </p>
      </div>
    </aside>
  );
}
