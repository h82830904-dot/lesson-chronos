import { Suspense } from "react";
import { LiveLessonView } from "@/components/live/LiveLessonView";

async function LiveLessonContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LiveLessonView lessonId={id} />;
}

export default function LiveLessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div
          className="mx-auto max-w-4xl px-6 py-16 text-center text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          Загрузка режима проведения урока...
        </div>
      }
    >
      <LiveLessonContent params={params} />
    </Suspense>
  );
}
