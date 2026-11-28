import { Suspense } from "react";
import { LessonEditor } from "@/components/editor/LessonEditor";

async function LessonDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LessonEditor lessonId={id} />;
}

export default function LessonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div
          className="mx-auto max-w-4xl px-6 py-12 text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Загрузка плана урока...
        </div>
      }
    >
      <LessonDetailContent params={params} />
    </Suspense>
  );
}
