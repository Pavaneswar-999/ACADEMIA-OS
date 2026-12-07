export function BrandMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border border-[#1B4332]/20 bg-[#1B4332] text-[#F6F4EF] ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[60%] w-[60%]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 19.5V6.5a2 2 0 0 1 2-2h5v16H6a2 2 0 0 0-2 2Z" />
        <path d="M20 19.5V6.5a2 2 0 0 0-2-2h-5v16h5a2 2 0 0 1 2 2Z" />
        <path d="M7.5 8.5h1.5" />
        <path d="M15 8.5h1.5" />
        <path d="M15 12h1.5" />
      </svg>
    </span>
  );
}
