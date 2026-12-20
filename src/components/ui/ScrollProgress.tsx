/** Thin yellow reading-progress line at the very top of the page (CSS scroll timeline). */
export function ScrollProgress() {
  return <div aria-hidden className="scroll-progress fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-highlight" />;
}
