
"use client";

import {
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  FileText,
  Image as ImageIcon,
  Loader2,
  Save,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";

type Category = "websites" | "games" | "design" | "other";

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const ALLOWED_EXTENSIONS = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "webp",
];

export default function NewProjectPage() {
  const router = useRouter();

  const [titleHy, setTitleHy] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [titleRu, setTitleRu] = useState("");

  const [descriptionHy, setDescriptionHy] = useState("");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [descriptionRu, setDescriptionRu] = useState("");

  const [category, setCategory] = useState<Category>("websites");
  const [externalUrl, setExternalUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isVisible, setIsVisible] = useState(true);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    setError("");
    setSelectedFile(null);

    if (!file) return;

    const extension = file.name
      .split(".")
      .pop()
      ?.toLowerCase();

    if (
      !extension ||
      !ALLOWED_EXTENSIONS.includes(extension)
    ) {
      setError(
        "Թույլատրվում են միայն PDF, JPG, JPEG, PNG և WEBP ֆայլեր։"
      );
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Ֆայլի առավելագույն չափը 20 ՄԲ է։");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (
      !titleHy.trim() ||
      !titleEn.trim() ||
      !titleRu.trim()
    ) {
      setError(
        "Լրացրու նախագծի վերնագիրը երեք լեզուներով։"
      );
      return;
    }

    if (externalUrl.trim()) {
      try {
        const parsedUrl = new URL(externalUrl.trim());

        if (
          parsedUrl.protocol !== "https:" &&
          parsedUrl.protocol !== "http:"
        ) {
          throw new Error("Invalid URL protocol");
        }
      } catch {
        setError("Մուտքագրիր արտաքին հղման ճիշտ հասցե։");
        return;
      }
    }

    setLoading(true);

    const supabase = createClient();
    let uploadedFilePath: string | null = null;

    try {
      let fileUrl: string | null = null;
      let fileType: string | null = null;

      if (selectedFile) {
        const extension = selectedFile.name
          .split(".")
          .pop()
          ?.toLowerCase();

        if (
          !extension ||
          !ALLOWED_EXTENSIONS.includes(extension)
        ) {
          throw new Error("Ֆայլի ձևաչափը թույլատրված չէ։");
        }

        const filePath =
          `projects/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("portfolio-files")
          .upload(filePath, selectedFile, {
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          throw uploadError;
        }

        uploadedFilePath = filePath;

        const { data: publicUrlData } = supabase.storage
          .from("portfolio-files")
          .getPublicUrl(filePath);

        fileUrl = publicUrlData.publicUrl;
        fileType = extension;
      }

      const { error: insertError } = await supabase
        .from("projects")
        .insert({
          title_hy: titleHy.trim(),
          title_en: titleEn.trim(),
          title_ru: titleRu.trim(),

          description_hy: descriptionHy.trim() || null,
          description_en: descriptionEn.trim() || null,
          description_ru: descriptionRu.trim() || null,

          category,
          external_url: externalUrl.trim() || null,
          file_url: fileUrl,
          thumbnail_url:
            fileType && fileType !== "pdf" ? fileUrl : null,
          file_type: fileType,
          is_visible: isVisible,
          sort_order: 0,
        });

      if (insertError) {
        throw insertError;
      }

      router.push("/admin");
      router.refresh();
    } catch (err: unknown) {
      console.error("Project creation error details:", {
        message:
          err instanceof Error
            ? err.message
            : (err as { message?: string })?.message,
        code: (err as { code?: string })?.code,
        details: (err as { details?: string })?.details,
        hint: (err as { hint?: string })?.hint,
      });

      const errorMessage =
        err instanceof Error
          ? err.message
          : (err as { message?: string })?.message;

      setError(
        errorMessage
          ? `Չհաջողվեց ավելացնել նախագիծը։ ${errorMessage}`
          : "Չհաջողվեց ավելացնել նախագիծը։ Ստուգիր Supabase-ի կարգավորումները։"
      );

      // Եթե ֆայլը վերբեռնվել է, բայց տվյալների բազայում
      // գրանցումը ձախողվել է, փորձում ենք հեռացնել ավելորդ ֆայլը։
      if (uploadedFilePath) {
        const { error: cleanupError } = await supabase.storage
          .from("portfolio-files")
          .remove([uploadedFilePath]);

        if (cleanupError) {
          console.error(
            "Uploaded file cleanup error:",
            cleanupError
          );
        }
      }
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-[#080D1B] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-blue-500";

  const labelClass =
    "block text-sm font-medium text-slate-300";

  return (
    <main className="min-h-screen bg-[#080D1B] px-5 py-10 text-white">
      <div className="mx-auto max-w-4xl">

        <button
          type="button"
          onClick={() => router.push("/admin")}
          className="mb-8 flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Վերադառնալ ադմինիստրատորի էջ
        </button>

        <div className="mb-10">
          <p className="mb-2 text-sm font-medium text-blue-400">
            TADEVOS TSATURYAN
          </p>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Ավելացնել նախագիծ
          </h1>

          <p className="mt-3 text-sm text-slate-400">
            Լրացրու նախագծի տվյալները և պահպանիր այն պորտֆոլիոյում։
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">

          <section className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8">
            <h2 className="mb-6 text-xl font-semibold">
              Նախագծի վերնագիր
            </h2>

            <div className="grid gap-5">
              <label className={labelClass}>
                Հայերեն
                <input
                  className={inputClass}
                  value={titleHy}
                  onChange={(e) => setTitleHy(e.target.value)}
                  placeholder="Օրինակ՝ Իմ առաջին կայքը"
                  required
                />
              </label>

              <label className={labelClass}>
                English
                <input
                  className={inputClass}
                  value={titleEn}
                  onChange={(e) => setTitleEn(e.target.value)}
                  placeholder="Example: My First Website"
                  required
                />
              </label>

              <label className={labelClass}>
                Русский
                <input
                  className={inputClass}
                  value={titleRu}
                  onChange={(e) => setTitleRu(e.target.value)}
                  placeholder="Например: Мой первый сайт"
                  required
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8">
            <h2 className="mb-6 text-xl font-semibold">
              Նկարագրություն
            </h2>

            <div className="grid gap-5">
              <label className={labelClass}>
                Հայերեն
                <textarea
                  className={inputClass}
                  rows={4}
                  value={descriptionHy}
                  onChange={(e) => setDescriptionHy(e.target.value)}
                  placeholder="Նկարագրիր նախագիծը հայերեն..."
                />
              </label>

              <label className={labelClass}>
                English
                <textarea
                  className={inputClass}
                  rows={4}
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                  placeholder="Describe the project in English..."
                />
              </label>

              <label className={labelClass}>
                Русский
                <textarea
                  className={inputClass}
                  rows={4}
                  value={descriptionRu}
                  onChange={(e) => setDescriptionRu(e.target.value)}
                  placeholder="Опиши проект на русском..."
                />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8">
            <h2 className="mb-6 text-xl font-semibold">
              Կատեգորիա և հղում
            </h2>

            <label className={labelClass}>
              Կատեգորիա
              <select
                className={inputClass}
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as Category)
                }
              >
                <option value="websites">Websites</option>
                <option value="games">Games</option>
                <option value="design">Graphic Design</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label className={`${labelClass} mt-5`}>
              Արտաքին հղում (ըստ ցանկության)
              <input
                type="url"
                className={inputClass}
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://example.com"
              />
            </label>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8">
            <h2 className="mb-3 text-xl font-semibold">
              Նախագծի ֆայլ
            </h2>

            <p className="mb-6 text-sm text-slate-400">
              Կարող ես կցել նախագիծը ներկայացնող նկար կամ PDF փաստաթուղթ։
              Առավելագույն չափը՝ 20 ՄԲ։
            </p>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-blue-500/30 bg-blue-500/5 px-5 py-10 text-center transition hover:border-blue-400 hover:bg-blue-500/10">

              {selectedFile ? (
                <>
                  {selectedFile.type === "application/pdf" ? (
                    <FileText className="mb-3 h-9 w-9 text-blue-400" />
                  ) : (
                    <ImageIcon className="mb-3 h-9 w-9 text-blue-400" />
                  )}

                  <span className="max-w-full break-all text-sm font-medium text-white">
                    {selectedFile.name}
                  </span>

                  <span className="mt-2 text-xs text-slate-400">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} ՄԲ
                  </span>
                </>
              ) : (
                <>
                  <Upload className="mb-3 h-9 w-9 text-blue-400" />

                  <span className="text-sm font-medium text-white">
                    Ընտրել ֆայլ
                  </span>

                  <span className="mt-2 text-xs text-slate-400">
                    PDF, JPG, JPEG, PNG կամ WEBP
                  </span>
                </>
              )}

              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </section>

          <section className="rounded-2xl border border-white/10 bg-[#111A2D] p-6 sm:p-8">
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold">
                  Հրապարակել նախագիծը
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Եթե անջատված է, նախագիծը չի ցուցադրվի այցելուներին։
                </p>
              </div>

              <input
                type="checkbox"
                checked={isVisible}
                onChange={(e) => setIsVisible(e.target.checked)}
                className="h-5 w-5 accent-blue-500"
              />
            </label>
          </section>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Save className="h-5 w-5" />
            )}

            {loading ? "Պահպանվում է..." : "Պահպանել նախագիծը"}
          </button>

        </form>
      </div>
    </main>
  );
}
