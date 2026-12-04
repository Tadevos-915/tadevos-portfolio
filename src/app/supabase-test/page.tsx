
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  title_hy: string;
  category: string;
  is_visible: boolean;
};

export default function SupabaseTestPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function testConnection() {
      try {
        const supabase = createClient();

        const { data, error } = await supabase
          .from("projects")
          .select("id, title_hy, category, is_visible")
          .order("sort_order", { ascending: true });

        if (error) {
          console.error("Supabase error:", error);

          const details = [
            error.message,
            error.details,
            error.hint,
            error.code ? `Code: ${error.code}` : "",
          ]
            .filter(Boolean)
            .join("\n");

          throw new Error(details || JSON.stringify(error));
        }

        setProjects(data ?? []);
      } catch (err: unknown) {
        console.error("Connection test failed:", err);

        if (err instanceof Error) {
          setError(err.message);
        } else if (
          typeof err === "object" &&
          err !== null &&
          "message" in err
        ) {
          setError(String(err.message));
        } else {
          setError(JSON.stringify(err));
        }
      } finally {
        setLoading(false);
      }
    }

    testConnection();
  }, []);

  return (
    <main className="min-h-screen bg-[#080D1B] px-6 py-16 text-white">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-3 text-3xl font-bold">
          Supabase Connection Test
        </h1>

        <p className="mb-8 text-slate-400">
          Ստուգում ենք տվյալների բազայի հետ կապը։
        </p>

        {loading && (
          <p className="text-blue-400">
            Կապը ստուգվում է...
          </p>
        )}

        {!loading && !error && (
          <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-6">
            <h2 className="mb-2 text-xl font-semibold text-green-400">
              Կապը հաջողությամբ հաստատվեց։
            </h2>

            <p className="mb-5 text-slate-300">
              Ստացված աշխատանքների քանակը՝ {projects.length}
            </p>

            {projects.length === 0 ? (
              <p className="text-slate-400">
                Տվյալների բազան դեռ դատարկ է։ Սա նորմալ է։
              </p>
            ) : (
              <div className="space-y-3">
                {projects.map((project) => (
                  <div
                    key={project.id}
                    className="rounded-lg border border-white/10 bg-white/5 p-4"
                  >
                    <p className="font-semibold">
                      {project.title_hy}
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      {project.category}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!loading && error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-6">
            <h2 className="mb-3 text-xl font-semibold text-red-400">
              Կապի սխալ
            </h2>

            <pre className="whitespace-pre-wrap break-words text-sm text-slate-300">
              {error}
            </pre>
          </div>
        )}
      </div>
    </main>
  );
}
