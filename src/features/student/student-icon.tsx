const icons = {
  "top-picks": <path d="M10 2l2.2 5.8L18 10l-5.8 2.2L10 18l-2.2-5.8L2 10l5.8-2.2L10 2Zm9 12 1 2.7 2.7 1L20 19l-1 2.7-1-2.7-2.7-1 2.7-1L19 14Z" />,
  competition: <path d="M7 4h10v4a5 5 0 0 1-10 0V4Zm0 2H4v2a3 3 0 0 0 3 3m10-5h3v2a3 3 0 0 1-3 3m-5 2v5m-4 2h8" />,
  scholarship: <path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v5a10 10 0 0 0 12 0v-5m4-2v6" />,
  upskilling: <path d="m13 2-8 12h6l-1 8 9-12h-6l1-8Z" />,
  bookmark: <path d="M6 4h12v16l-6-4-6 4V4Z" />,
  book: <path d="M12 5c-3-1.5-6-1.5-9-1v14c3-.5 6-.5 9 1 3-1.5 6-1.5 9-1V4c-3-.5-6-.5-9 1Zm0 0v14" />,
  interests: <path d="m12 2 2 5 5 2-5 2-2 5-2-5-5-2 5-2 2-5ZM5 17h4m-2-2v4m11-2h4m-2-2v4" />,
};

export function StudentIcon({ name, className, filled = false }: {
  name: keyof typeof icons;
  className?: string;
  filled?: boolean;
}) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"}
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      className={className ? `size-5 shrink-0 ${className}` : "size-5 shrink-0"}>
      {icons[name]}
    </svg>
  );
}
