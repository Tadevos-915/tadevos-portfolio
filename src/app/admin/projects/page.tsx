
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  FolderOpen,
  Eye,
  EyeOff,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  AlertCircle,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Project = {
  id: string;
  title_hy: string;
  title_en: string;
  title_ru: string;
  description_hy: string | null;
  description_en: string | null;
  description_ru: string | null;
  category: "websites" | "games" | "design" | "other";
  external_url: string | null;
  file_url: string | null;
  thumbnail_url: string | null;
  file_type: string | null;
  is_visible: boolean;
  sort_order: number;
  created_at?: string;
};

const categoryNames: Record<string, string> = {
  websites: "Կայքեր",
  games: "Խաղեր",
  design: "Դիզայն",
  other: "Այլ",
};

const BUCKET = "portfolio-files";

function getStoragePath(url: string | null): string | null {
  if (!url) return null;

  try {
    const parsedUrl = new URL(url);
    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const markerIndex = parsedUrl.pathname.indexOf(marker);

    if (markerIndex === -1) return null;

    return decodeURIComponent(
      parsedUrl.pathname.slice(markerIndex + marker.length)
    );
  } catch {
    return null;
  }
}

export default function ProjectsManagementPage() {
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.replace("/admin/login");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adminError || !admin) {
        router.replace("/admin/login?error=access_denied");
        return;
      }

      const { data, error: projectsError } = await supabase
        .from("projects")
        .select(
          "id, title_hy, title_en, title_ru, description_hy, description_en, description_ru, category, external_url, file_url, thumbnail_url, file_type, is_visible, sort_order, created_at"
        )
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });

      if (projectsError) throw projectsError;

      setProjects((data ?? []) as Project[]);
    } catch (err) {
      console.error("Projects loading error:", err);
      setError("Չհաջողվեց բեռնել նախագծերը։ Փորձիր կրկին։");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  async function toggleVisibility(project: Project) {
    setBusyId(project.id);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      const { error: updateError } = await supabase
        .from("projects")
        .update({ is_visible: !project.is_visible })
        .eq("id", project.id);

      if (updateError) throw updateError;

      setProjects((current) =>
        current.map((item) =>
          item.id === project.id
            ? { ...item, is_visible: !item.is_visible }
            : item
        )
      );

      setMessage(
        project.is_visible
          ? "Նախագիծը թաքցվեց։"
          : "Նախագիծը հաջողությամբ հրապարակվեց։"
      );
    } catch (err) {
      console.error("Visibility update error:", err);
      setError("Չհաջողվեց փոխել նախագծի տեսանելիությունը։");
    } finally {
      setBusyId(null);
    }
  }

  async function deleteProject(project: Project) {
    const confirmed = window.confirm(
      `Վստա՞հ ես, որ ցանկանում ես ջնջել «${project.title_hy}» նախագիծը։ Այս գործողությունը հնարավոր չէ հետարկել։`
    );

    if (!confirmed) return;

    setBusyId(project.id);
    setError("");
    setMessage("");

    try {
      const supabase = createClient();

      // Նախ հեռացնում ենք նախագիծը տվյալների բազայից։
      const { error: deleteError } = await supabase
        .from("projects")
        .delete()
        .eq("id", project.id);

      if (deleteError) throw deleteError;

      // Եթե նախագիծը հեռացվել է, փորձում ենք ջնջել նաև դրա ֆայլը։
      const storagePath = getStoragePath(project.file_url);

      if (storagePath) {
        const { error: storageError } = await supabase.storage
          .from(BUCKET)
          .remove([storagePath]);

        if (storageError) {
          console.error("Storage deletion error:", storageError);

          setMessage(
            "Նախագիծը ջնջվեց, սակայն դրա ֆայլը չհաջողվեց հեռացնել Storage-ից։"
          );
        } else {
          setMessage("Նախագիծը և դրա ֆայլը հաջողությամբ ջնջվեցին։");
        }
      } else {
        setMessage("Նախագիծը հաջողությամբ ջնջվեց։");
      }

      setProjects((current) =>
        current.filter((item) => item.id !== project.id)
      );
    } catch (err) {
      console.error("Project deletion error:", err);
      setError("Չհաջողվեց ջնջել նախագիծը։ Փորձիր կրկին։");
    } finally {
      setBusyId(null);
    }
  }

  async function moveProject(project: Project, direction: "up" | "down") {
    const currentIndex = projects.findIndex(
      (item) => item.id === project.id
    );

    if (currentIndex === -1) return;

    const targetIndex =
      direction === "up" ? currentIndex - 1 : currentIndex + 1;

    if (targetIndex < 0 || targetIndex >= projects.length) return;

    setBusyId(project.id);
    setError("");
    setMessage("");

    const reordered = [...projects];

    [reordered[currentIndex], reordered[targetIndex]] = [
      reordered[targetIndex],
      reordered[currentIndex],
    ];

    try {
      const supabase = createClient();

      // Պահպանում ենք նոր հերթականությունը տվյալների բազայում։
      for (let index = 0; index < reordered.length; index++) {
        const { error: updateError } = await supabase
          .from("projects")
          .update({ sort_order: index })
          .eq("id", reordered[index].id);

        if (updateError) throw updateError;
      }

      setProjects(
        reordered.map((item, index) => ({
          ...item,
          sort_order: index,
        }))
      );

      setMessage("Նախագծերի հերթականությունը պահպանվեց։");
    } catch (err) {
      console.error("Project reorder error:", err);
      setError(
        "Չհաջողվեց պահպանել նոր հերթականությունը։ Ցանկը թարմացվում է։"
      );
      await loadProjects();
    } finally {
      setBusyId(null);
    }
  }

  const visibleCount = projects.filter(
    (project) => project.is_visible
  ).length;

  return (
    <main className="min-h-screen bg-[#080D1B] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/admin"
              className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-blue-400"
            >
              <ArrowLeft size={16} />
              Վերադառնալ ադմինիստրատոր
            </Link>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Նախագծերի կառավարում
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Ավելացրու, կառավարիր և վերահսկիր քո աշխատանքները։
            </p>
          </div>

          <Link
            href="/admin/projects/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold transition hover:bg-blue-500"
          >
            <Plus size={18} />
            Ավելացնել նախագիծ
          </Link>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#111A2D] p-5">
            <div className="mb-3 flex items-center gap-2 text-slate-400">
              <FolderOpen size={18} />
              <span className="text-sm">Բոլոր նախագծերը</span>
            </div>
            <p className="text-3xl font-bold">{projects.length}</p>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-[#111A2D] p-5">
            <div className="mb-3 flex items-center gap-2 text-emerald-400">
              <Eye size={18} />
              <span className="text-sm">Հրապարակված</span>
            </div>
            <p className="text-3xl font-bold">{visibleCount}</p>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-[#111A2D] p-5">
            <div className="mb-3 flex items-center gap-2 text-amber-400">
              <EyeOff size={18} />
              <span className="text-sm">Թաքցված</span>
            </div>
            <p className="text-3xl font-bold">
              {projects.length - visibleCount}
            </p>
          </div>
        </section>

        {message && (
          <div
            role="status"
            className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-300"
          >
            {message}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Նախագծերի ցանկ</h2>

          <button
            type="button"
            onClick={loadProjects}
            disabled={loading || busyId !== null}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Թարմացնել
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center gap-3 text-blue-400">
            <Loader2 size={22} className="animate-spin" />
            Բեռնվում են նախագծերը...
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-[#111A2D] px-6 py-16 text-center">
            <FolderOpen
              size={42}
              className="mx-auto mb-4 text-slate-500"
            />
            <h3 className="text-lg font-semibold">
              Դեռ նախագծեր չկան
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              Ավելացրու քո առաջին աշխատանքը։
            </p>
            <Link
              href="/admin/projects/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold hover:bg-blue-500"
            >
              <Plus size={17} />
              Ավելացնել նախագիծ
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((project, index) => (
              <article
                key={project.id}
                className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#111A2D] p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="flex h-24 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#080D1B] sm:w-36">
                  {project.thumbnail_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.thumbnail_url}
                      alt={project.title_hy}
                      className="h-full w-full object-cover"
                    />
                  ) : project.file_type === "pdf" ? (
                    <FileText
                      size={36}
                      className="text-red-400"
                    />
                  ) : (
                    <ImageIcon
                      size={36}
                      className="text-blue-400"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <h3 className="break-words text-lg font-semibold">
                      {project.title_hy}
                    </h3>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs ${
                        project.is_visible
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-amber-500/10 text-amber-400"
                      }`}
                    >
                      {project.is_visible
                        ? "Հրապարակված"
                        : "Թաքցված"}
                    </span>
                  </div>

                  <p className="text-sm text-slate-400">
                    {categoryNames[project.category] ?? "Այլ"}
                    {" · "}
                    {project.file_type?.toUpperCase() ?? "Ֆայլ չկա"}
                  </p>

                  {project.description_hy && (
                    <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                      {project.description_hy}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap gap-2">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveProject(project, "up")}
                      disabled={busyId !== null || index === 0}
                      title="Տեղափոխել վերև"
                      aria-label="Տեղափոխել վերև"
                      className="flex items-center justify-center rounded-xl border border-white/10 p-3 text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowUp size={17} />
                    </button>

                    <button
                      type="button"
                      onClick={() => moveProject(project, "down")}
                      disabled={
                        busyId !== null || index === projects.length - 1
                      }
                      title="Տեղափոխել ներքև"
                      aria-label="Տեղափոխել ներքև"
                      className="flex items-center justify-center rounded-xl border border-white/10 p-3 text-slate-300 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowDown size={17} />
                    </button>
                  </div>

                  <Link
                    href={`/admin/projects/${project.id}/edit`}
                    aria-label="Խմբագրել նախագիծը"
                    className="flex items-center gap-2 rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-3 text-sm font-medium text-blue-400 transition hover:bg-blue-500/20"
                  >
                    <Pencil size={16} />
                    Խմբագրել
                  </Link>

                  {project.external_url && (
                    <a
                      href={project.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Բացել արտաքին հղումը"
                      className="flex items-center justify-center rounded-xl border border-white/10 p-3 text-slate-300 transition hover:bg-white/10"
                    >
                      <ExternalLink size={17} />
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleVisibility(project)}
                    disabled={busyId !== null}
                    className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                      project.is_visible
                        ? "border border-amber-500/20 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                        : "border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                    }`}
                  >
                    {busyId === project.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : project.is_visible ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}

                    {project.is_visible ? "Թաքցնել" : "Հրապարակել"}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteProject(project)}
                    disabled={busyId !== null}
                    aria-label="Ջնջել նախագիծը"
                    className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {busyId === project.id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                    Ջնջել
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
