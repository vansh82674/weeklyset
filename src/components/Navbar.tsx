"use client";

import ThemeToggle from "./ThemeToggle";
import LogoutButton from "./LogoutButton";

export default function Navbar() {
    return (
        <nav className="sticky top-4 z-40 mb-8 mx-4 sm:mx-0 flex items-center justify-between glass-panel px-5 py-3 rounded-2xl">
            <div className="flex items-center gap-4">
                <span className="text-2xl font-black italic tracking-tighter mr-8">
                    WEEKLY<span className="text-[var(--color-text-secondary)]">SET</span>
                </span>
            </div>
            <div className="flex items-center gap-2">
                <ThemeToggle />
                <div className="h-6 w-px bg-[var(--color-border-subtle)]" />
                <LogoutButton />
            </div>
        </nav>
    );
}
