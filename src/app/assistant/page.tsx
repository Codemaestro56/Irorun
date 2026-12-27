import type { Metadata } from "next";
import AssistantPanel from "@/components/AssistantPanel";

export const metadata: Metadata = { title: "Research assistant" };

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-4xl">Research assistant</h1>
        <p className="mt-2 text-mut">Ask a question. Irorun searches the library and answers only from the judgments it finds, with the sources shown.</p>
      </div>
      <div className="rounded-xl border bg-surface p-5">
        <AssistantPanel />
      </div>
    </div>
  );
}
