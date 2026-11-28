import { LessonEditor } from "@/components/editor/LessonEditor";

export default async function LessonDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LessonEditor lessonId={id} />;
}
