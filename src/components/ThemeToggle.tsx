"use client";

import { useTheme } from "next-themes";
import { useState, useRef, useEffect } from "react";
import { Moon, Sun } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ThemeToggle() {
    const { theme, setTheme, systemTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [isAnimating, setIsAnimating] = useState(false);
    const [animationCoords, setAnimationCoords] = useState({ x: 0, y: 0 });
    const [overlayTheme, setOverlayTheme] = useState("");
    const buttonRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const toggleTheme = (e: React.MouseEvent) => {
        if (!mounted || isAnimating) return;

        const currentTheme = theme === 'system' ? systemTheme : theme;
        const isDark = currentTheme === 'dark';
        const nextTheme = isDark ? 'light' : 'dark';

        const rect = buttonRef.current?.getBoundingClientRect();
        if (rect) {
            setAnimationCoords({
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
            });
        } else {
            setAnimationCoords({ x: e.clientX, y: e.clientY });
        }

        setOverlayTheme(isDark ? 'dark' : 'light');
        setIsAnimating(true);
        
        // Instantly switch the actual theme underneath
        setTheme(nextTheme);

        // Allow the animation to run then clean up
        setTimeout(() => {
            setIsAnimating(false);
        }, 600);
    };

    if (!mounted) return <div className="h-10 w-10" />; // placeholder

    const currentTheme = theme === 'system' ? systemTheme : theme;
    const isDark = currentTheme === 'dark';

    return (
        <>
            <button
                ref={buttonRef}
                onClick={toggleTheme}
                className="relative z-50 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 dark:bg-white/10 dark:hover:bg-white/20 bg-black/10 hover:bg-black/20"
                aria-label="Toggle theme"
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={isDark ? "dark" : "light"}
                        initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        exit={{ opacity: 0, scale: 0.5, rotate: 90 }}
                        transition={{ duration: 0.2 }}
                    >
                        {isDark ? <Sun size={20} className="text-white" /> : <Moon size={20} className="text-black" />}
                    </motion.div>
                </AnimatePresence>
            </button>

            {/* The shrinking overlay */}
            <AnimatePresence>
                {isAnimating && (
                    <motion.div
                        initial={{ clipPath: `circle(150% at ${animationCoords.x}px ${animationCoords.y}px)` }}
                        animate={{ clipPath: `circle(0% at ${animationCoords.x}px ${animationCoords.y}px)` }}
                        exit={{ clipPath: `circle(0% at ${animationCoords.x}px ${animationCoords.y}px)` }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className={`fixed inset-0 z-40 pointer-events-none ${overlayTheme === 'dark' ? 'bg-black' : 'bg-[#F1F1F1]'}`}
                    />
                )}
            </AnimatePresence>
        </>
    );
}
