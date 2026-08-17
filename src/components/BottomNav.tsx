"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dumbbell, History } from 'lucide-react';

export default function BottomNav() {
    const pathname = usePathname();

    if (pathname === '/' || pathname === '/login') return null;

    return (
        <div className="fixed bottom-0 left-0 right-0 z-40 glass-panel border-t border-b-0 border-l-0 border-r-0 pb-safe">
            <div className="flex justify-around items-center h-16 max-w-md mx-auto">
                <Link href="/dashboard" className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${pathname === '/dashboard' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <Dumbbell size={20} strokeWidth={pathname === '/dashboard' ? 2.5 : 2} />
                    <span className="text-[10px] font-medium tracking-wide uppercase">Workout</span>
                </Link>
                <Link href="/history" className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${pathname === '/history' ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>
                    <History size={20} strokeWidth={pathname === '/history' ? 2.5 : 2} />
                    <span className="text-[10px] font-medium tracking-wide uppercase">History</span>
                </Link>
            </div>
        </div>
    );
}
