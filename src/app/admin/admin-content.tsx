
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  ShieldCheck,
  FolderOpen,
  Settings,
  Mail,
  Plus,
  ListChecks,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./logout-button";

export default async function AdminContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/admin/login");
  }

  const { data: admin, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError || !admin) {
    redirect("/admin/login?error=access_denied");
  }

  return (
    <main className="min-h-screen bg-[#080D1B] px-5 py-10 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="mb-12 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="mb-2 text-sm font-medium text-blue-400">
              TADEVOS TSATURYAN
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Պորտֆոլիոյի կառավարման վահանակ
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 sm:items-end">
            <div className="flex items-center gap-2 rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
              <ShieldCheck className="h-5 w-5" />
              Ադմինիստրատորի մուտքը հաստատված է
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Mail className="h-4 w-4 text-blue-400" />
              <span>
                {user.email ?? "Էլեկտրոնային փոստը հասանելի չէ"}
              </span>
            </div>

            <LogoutButton />
          </div>
        </header>

        <section className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#111A2D] p-7">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10">
              <FolderOpen className="h-6 w-6 text-blue-400" />
            </div>

            <h2 className="text-xl font-semibold">
              Նախագծեր
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Այստեղ կկառավարես կայքերը, խաղերը,
              դիզայնները և մյուս աշխատանքները։
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/admin/projects"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-5 py-3 text-sm font-semibold text-blue-400 transition hover:bg-blue-500/20"
              >
                <ListChecks className="h-4 w-4" />
                Կառավարել նախագծերը
              </Link>

              <Link
                href="/admin/projects/new"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
              >
                <Plus className="h-4 w-4" />
                Ավելացնել նախագիծ
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111A2D] p-7">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10">
              <Settings className="h-6 w-6 text-indigo-400" />
            </div>

            <h2 className="text-xl font-semibold">
              Կարգավորումներ
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Այստեղ հետագայում կավելացնենք
              պորտֆոլիոյի ընդհանուր կարգավորումները։
            </p>

            <p className="mt-5 text-sm text-indigo-400">
              Կարգավորումները՝ հաջորդ քայլերում
            </p>
          </div>
        </section>

        <footer className="mt-16 border-t border-white/10 pt-6 text-center text-xs text-slate-600">
          © 2026 Tadevos Tsaturyan — Admin Panel
        </footer>
      </div>
    </main>
  );
}
