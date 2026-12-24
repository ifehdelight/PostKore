import type { Metadata } from "next";
import { PostComposer } from "@/components/post-composer";
import type { PostWorkflow } from "@/lib/workspace";

export const metadata: Metadata = {
  title: "Create",
};

const WORKFLOWS: PostWorkflow[] = [
  "create_for_me",
  "help_me_write",
  "work_with_ideas",
];

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rawWorkflow = typeof params.workflow === "string" ? params.workflow : null;
  const rawMode = typeof params.mode === "string" ? params.mode : null;
  const workflow: PostWorkflow = WORKFLOWS.includes(rawWorkflow as PostWorkflow)
    ? (rawWorkflow as PostWorkflow)
    : rawMode === "note"
      ? "work_with_ideas"
      : "create_for_me";
  const idea = typeof params.idea === "string" ? params.idea : null;
  const draftId = typeof params.draft === "string" ? params.draft : null;
  const targetDate =
    typeof params.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : null;

  return (
    <PostComposer
      initialWorkflow={workflow}
      idea={idea}
      draftId={draftId}
      targetDate={targetDate}
    />
  );
}
