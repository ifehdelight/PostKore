import type { Metadata } from "next";
import { PostComposer } from "@/components/post-composer";

export const metadata: Metadata = {
  title: "Create",
};

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const mode = params.mode === "note" ? "note" : "post";
  const idea = typeof params.idea === "string" ? params.idea : null;
  const draftId = typeof params.draft === "string" ? params.draft : null;

  return <PostComposer mode={mode} idea={idea} draftId={draftId} />;
}
