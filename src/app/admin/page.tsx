
import { Suspense } from "react";
import AdminContent from "./admin-content";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#080D1B] text-white">
          <p className="text-blue-400">Բեռնվում է ադմինիստրատորի վահանակը...</p>
        </main>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
