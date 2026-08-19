"use client";

import ThemeToggle from "./ThemeToggle";
import LogoutButton from "./LogoutButton";

export default function Navbar() {
    return (
        <nav className="sticky top-4 z-40 mb-8 mx-2 sm:mx-0 flex items-center justify-between bg-background border border-border-subtle px-4 py-3 sm:px-5 sm:py-3 rounded-2xl shadow-sm">
            <div className="flex items-center gap-2 sm:gap-4">
                <span className="text-xl sm:text-2xl font-black italic tracking-tighter mr-2 sm:mr-8">
                    WEEKLY<span className="text-(--color-text-secondary)">SET</span>
                </span>
                <p className="text-xs font-medium text-(--color-text-secondary) opacity-80">
                    Build Your Perfect Week
                </p>
            </div>
            <div className="flex items-center gap-2">
                <ThemeToggle />
                <div className="h-6 w-px bg-(--color-border-subtle)" />
                <LogoutButton />
            </div>
        </nav>
    );
}
