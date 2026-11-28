import { LiveLessonView } from "@/components/live/LiveLessonView";

export default async function LiveLessonPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <LiveLessonView lessonId={id} />;
}
