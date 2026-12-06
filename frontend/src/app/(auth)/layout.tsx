import { ReactNode } from "react";
import { Columns3, FolderKanban, ListChecks } from "lucide-react";

import { Logo } from "@/components/brand/Logo";

const highlights = [
    { icon: FolderKanban, text: "Organize every project in one workspace" },
    { icon: Columns3, text: "Switch between Kanban boards and tables" },
    { icon: ListChecks, text: "Track items from backlog to done" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <div className="grid min-h-screen flex-1 lg:grid-cols-2">
            <aside className="relative hidden overflow-hidden bg-[#111118] [--logo-disc:#111118] p-10 text-white lg:flex lg:flex-col lg:justify-between">
                <Logo className="text-white" />

                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-32 top-1/2 size-[28rem] -translate-y-1/2 rounded-full bg-amber-400/90 blur-[2px]"
                >
                    <div className="absolute left-10 top-4 size-[28rem] rounded-full bg-[#111118]" />
                </div>

                <div className="relative max-w-sm space-y-6">
                    <h2 className="text-3xl font-semibold leading-tight">
                        Plan, track, and ship your projects.
                    </h2>
                    <ul className="space-y-3 text-sm text-white/75">
                        {highlights.map(({ icon: Icon, text }) => (
                            <li key={text} className="flex items-center gap-3">
                                <Icon className="size-4 text-amber-400" />
                                {text}
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative text-xs text-white/50">
                    &copy; {new Date().getFullYear()} Eclipse
                </p>
            </aside>

            <main className="flex flex-col px-4 py-8 sm:px-8">
                <Logo className="lg:hidden" />
                <div className="flex flex-1 items-center justify-center py-10">
                    <div className="w-full max-w-sm">{children}</div>
                </div>
            </main>
        </div>
    );
}
