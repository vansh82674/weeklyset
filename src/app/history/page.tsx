import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import HistoryClient from "./HistoryClient";
import Navbar from "@/components/Navbar";

export default async function HistoryPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }
    return (
        <div className="flex-1 w-full max-w-md mx-auto p-4 flex flex-col pt-4 pb-32">
            <Navbar />
            <h1 className="text-3xl font-bold tracking-tight mb-6 px-2">Workout History</h1>
            <HistoryClient />
        </div>
    );
}
