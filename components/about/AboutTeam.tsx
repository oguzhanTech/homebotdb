import { AuthorAvatar } from "@/components/update/AuthorCard";
import type { Editor } from "@/types/editor";

export function AboutTeam({ editors }: { editors: Editor[] }) {
  return (
    <ul className="mt-6 space-y-6">
      {editors.map((editor) => (
        <li key={editor.id} className="flex items-start gap-4">
          <AuthorAvatar authorId={editor.id} className="h-20 w-20" />
          <div className="min-w-0 pt-0.5">
            <p className="text-lg font-semibold tracking-tight text-ink">
              {editor.name}
            </p>
            <p className="mt-0.5 text-sm font-medium text-blue">{editor.role}</p>
            <p className="mt-2 text-[15px] leading-relaxed text-[#565f6b]">
              {editor.bio}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
