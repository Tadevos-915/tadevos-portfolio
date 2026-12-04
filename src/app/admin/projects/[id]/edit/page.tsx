
"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Save,
  Loader2,
  Upload,
  FileText,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Category = "websites" | "games" | "design" | "other";

type Project = {
  id: string;
  title_hy: string;
  title_en: string;
  title_ru: string;
  description_hy: string | null;
  description_en: string | null;
  description_ru: string | null;
  category: Category;
  external_url: string | null;
  file_url: string | null;
  thumbnail_url: string | null;
  file_type: string | null;
  is_visible: boolean;
  sort_order: number;
};

const MAX_FILE_SIZE = 20 * 1024 * 1024;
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

function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}

export default function EditProjectPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#080D1B] text-blue-400">
          <Loader2 className="mr-3 animate-spin" />
          Բեռնվում է խմբագրման էջը...
        </main>
      }
    >
      <EditProjectContent />
    </Suspense>
  );
}

function EditProjectContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const projectId = params.id;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [project, setProject] = useState<Project | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [form, setForm] = useState({
    title_hy: "",
    title_en: "",
    title_ru: "",
    description_hy: "",
    description_en: "",
    description_ru: "",
    category: "websites" as Category,
    external_url: "",
    is_visible: true,
  });

  useEffect(() => {
    let active = true;

    async function loadProject() {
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

        const { data, error: projectError } = await supabase
          .from("projects")
          .select(
            "id, title_hy, title_en, title_ru, description_hy, description_en, description_ru, category, external_url, file_url, thumbnail_url, file_type, is_visible, sort_order"
          )
          .eq("id", projectId)
          .single();

        if (projectError) throw projectError;

        if (!active) return;

        const loaded = data as Project;

        setProject(loaded);

        setForm({
          title_hy: loaded.title_hy ?? "",
          title_en: loaded.title_en ?? "",
          title_ru: loaded.title_ru ?? "",
          description_hy: loaded.description_hy ?? "",
          description_en: loaded.description_en ?? "",
          description_ru: loaded.description_ru ?? "",
          category: loaded.category,
          external_url: loaded.external_url ?? "",
          is_visible: loaded.is_visible,
        });
      } catch (err) {
        console.error("Project loading error:", err);

        if (active) {
          setError(
            "Չհաջողվեց բեռնել նախագիծը։ Ստուգիր հղումը և փորձիր կրկին։"
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProject();

    return () => {
      active = false;
    };
  }, [projectId, router]);

  function updateField(
    field: keyof typeof form,
    value: string | boolean
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function handleFileChange(file: File | null) {
    setError("");
    setSelectedFile(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!project) return;

    setError("");

    if (
      !form.title_hy.trim() ||
      !form.title_en.trim() ||
      !form.title_ru.trim()
    ) {
      setError("Լրացրու նախագծի վերնագրերը երեք լեզուներով։");
      return;
    }

    if (form.external_url.trim()) {
      try {
        const parsedUrl = new URL(form.external_url.trim());

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid URL protocol");
        }
      } catch {
        setError("Մուտքագրիր ճիշտ արտաքին հղում՝ https:// ձևաչափով։");
        return;
      }
    }

    if (selectedFile) {
      const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
      ];

      const extension = getFileExtension(selectedFile.name);

      if (
        !allowedTypes.includes(selectedFile.type) ||
        !["pdf", "jpg", "jpeg", "png", "webp"].includes(extension)
      ) {
        setError("Թույլատրվում են միայն PDF, JPG, PNG և WEBP ֆայլեր։");
        return;
      }

      if (selectedFile.size > MAX_FILE_SIZE) {
        setError("Ֆայլի առավելագույն չափը 20 ՄԲ է։");
        return;
      }
    }

    setSaving(true);

    const supabase = createClient();
    let newUploadedPath: string | null = null;

    try {
      let fileUrl = project.file_url;
      let fileType = project.file_type;
      let thumbnailUrl = project.thumbnail_url;

      if (selectedFile) {
        const extension = getFileExtension(selectedFile.name);

        const safeName = selectedFile.name
          .replace(/[^a-zA-Z0-9._-]/g, "-")
          .replace(/-+/g, "-");

        const newPath = `${crypto.randomUUID()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(newPath, selectedFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: selectedFile.type,
          });

        if (uploadError) throw uploadError;

        newUploadedPath = newPath;

        const { data: publicData } = supabase.storage
          .from(BUCKET)
          .getPublicUrl(newPath);

        fileUrl = publicData.publicUrl;
        fileType = extension;
        thumbnailUrl = extension === "pdf" ? null : fileUrl;
      }

      const { error: updateError } = await supabase
        .from("projects")
        .update({
          title_hy: form.title_hy.trim(),
          title_en: form.title_en.trim(),
          title_ru: form.title_ru.trim(),
          description_hy: form.description_hy.trim() || null,
          description_en: form.description_en.trim() || null,
          description_ru: form.description_ru.trim() || null,
          category: form.category,
          external_url: form.external_url.trim() || null,
          file_url: fileUrl,
          file_type: fileType,
          thumbnail_url: thumbnailUrl,
          is_visible: form.is_visible,
        })
        .eq("id", project.id);

      if (updateError) throw updateError;

      // Հին ֆայլը ջնջվում է միայն նոր ֆայլի և DB թարմացման հաջողությունից հետո։
      if (selectedFile && newUploadedPath) {
        const oldPath = getStoragePath(project.file_url);

        if (oldPath && oldPath !== newUploadedPath) {
          const { error: deleteError } = await supabase.storage
            .from(BUCKET)
            .remove([oldPath]);

          if (deleteError) {
            console.error("Old file deletion error:", deleteError);

            setError(
              "Նախագիծը թարմացվեց, սակայն հին ֆայլը չհաջողվեց ջնջել Storage-ից։"
            );

            router.refresh();
            return;
          }
        }
      }

      router.push("/admin/projects");
      router.refresh();
    } catch (err) {
      console.error("Project update error:", err);

      // Եթե տվյալների բազայի թարմացումը ձախողվեց,
      // փորձում ենք հեռացնել նոր վերբեռնված ֆայլը։
      if (newUploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove([newUploadedPath]);

        if (cleanupError) {
          console.error("New file cleanup error:", cleanupError);
        }
      }

      setError(
        err instanceof Error
          ? `Չհաջողվեց պահպանել փոփոխությունները։ ${err.message}`
          : "Չհաջողվեց պահպանել փոփոխությունները։"
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#080D1B] text-blue-400">
        <Loader2 className="mr-3 animate-spin" />
        Բեռնվում է նախագիծը...
      </main>
    );
  }

  if (!project) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#080D1B] px-4 text-white">
        <p className="mb-5 text-red-400">
          {error || "Նախագիծը չի գտնվել։"}
        </p>

        <Link
          href="/admin/projects"
          className="rounded-xl bg-blue-600 px-5 py-3"
        >
          Վերադառնալ նախագծերին
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080D1B] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/admin/projects"
          className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-blue-400"
        >
          <ArrowLeft size={16} />
          Վերադառնալ նախագծերին
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">
            Խմբագրել նախագիծը
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Փոփոխիր նախագծի տվյալները և պահպանիր թարմացումները։
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-white/10 bg-[#111A2D] p-5 sm:p-8"
        >
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">Վերնագրեր</h2>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Հայերեն վերնագիր *
              </label>

              <input
                required
                value={form.title_hy}
                onChange={(e) =>
                  updateField("title_hy", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080D1B] px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                English title *
              </label>

              <input
                required
                value={form.title_en}
                onChange={(e) =>
                  updateField("title_en", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080D1B] px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Русское название *
              </label>

              <input
                required
                value={form.title_ru}
                onChange={(e) =>
                  updateField("title_ru", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080D1B] px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold">Նկարագրություններ</h2>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Հայերեն նկարագրություն
              </label>

              <textarea
                rows={3}
                value={form.description_hy}
                onChange={(e) =>
                  updateField("description_hy", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080D1B] px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                English description
              </label>

              <textarea
                rows={3}
                value={form.description_en}
                onChange={(e) =>
                  updateField("description_en", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080D1B] px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Описание на русском
              </label>

              <textarea
                rows={3}
                value={form.description_ru}
                onChange={(e) =>
                  updateField("description_ru", e.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080D1B] px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold">
              Կատեգորիա և հղում
            </h2>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Կատեգորիա
              </label>

              <select
                value={form.category}
                onChange={(e) =>
                  updateField("category", e.target.value as Category)
                }
                className="w-full rounded-xl border border-white/10 bg-[#080D1B] px-4 py-3 outline-none focus:border-blue-500"
              >
                <option value="websites">Կայքեր</option>
                <option value="games">Խաղեր</option>
                <option value="design">Դիզայն</option>
                <option value="other">Այլ</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-300">
                Արտաքին հղում
              </label>

              <input
                type="url"
                value={form.external_url}
                onChange={(e) =>
                  updateField("external_url", e.target.value)
                }
                placeholder="https://example.com"
                className="w-full rounded-xl border border-white/10 bg-[#080D1B] px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold">Նախագծի ֆայլ</h2>

            {project.file_url && (
              <a
                href={project.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
              >
                <FileText size={17} />
                Դիտել ընթացիկ ֆայլը
              </a>
            )}

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#080D1B] px-5 py-8 text-center transition hover:border-blue-500">
              <Upload size={27} className="mb-3 text-blue-400" />

              <span className="font-medium">
                {selectedFile
                  ? selectedFile.name
                  : "Ընտրել նոր ֆայլ"}
              </span>

              <span className="mt-2 text-xs text-slate-500">
                PDF, JPG, PNG, WEBP · առավելագույնը 20 ՄԲ
              </span>

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleFileChange(e.target.files?.[0] ?? null)
                }
              />
            </label>

            {selectedFile && (
              <button
                type="button"
                onClick={() => setSelectedFile(null)}
                className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300"
              >
                <Trash2 size={15} />
                Չեղարկել նոր ֆայլի ընտրությունը
              </button>
            )}

            <p className="text-xs leading-5 text-amber-400/80">
              Նոր ֆայլը պահպանելուց հետո հին ֆայլը կջնջվի Storage-ից։
              Եթե նոր ֆայլ չընտրես, գործող ֆայլը կմնա անփոփոխ։
            </p>
          </section>

          <section className="rounded-xl border border-white/10 bg-[#080D1B] p-4">
            <label className="flex cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={form.is_visible}
                onChange={(e) =>
                  updateField("is_visible", e.target.checked)
                }
                className="h-5 w-5 accent-blue-500"
              />

              <span className="font-medium">
                Հրապարակել պորտֆոլիոյում
              </span>
            </label>

            <p className="mt-2 pl-8 text-xs text-slate-500">
              Եթե անջատված է, նախագիծը կպահպանվի ադմինիստրատորում,
              բայց այցելուները չեն տեսնի այն։
            </p>
          </section>

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-4 font-semibold transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <Loader2 size={19} className="animate-spin" />
            ) : (
              <Save size={19} />
            )}

            {saving
              ? "Պահպանվում է..."
              : "Պահպանել փոփոխությունները"}
          </button>
        </form>
      </div>
    </main>
  );
}
