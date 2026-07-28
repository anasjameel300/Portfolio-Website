"use client";

/**
 * PlaceholderApp — poetic one-liner for apps without full content yet.
 * Styled: italic, muted, centered. Quiet and intentional.
 */

interface PlaceholderAppProps {
  message: string;
}

export default function PlaceholderApp({ message }: PlaceholderAppProps) {
  return (
    <div className="flex h-full items-center justify-center p-6">
      <p className="text-center text-sm italic leading-relaxed text-zinc-500">
        {message}
      </p>
    </div>
  );
}
