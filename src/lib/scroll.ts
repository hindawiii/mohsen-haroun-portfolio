export const SCROLL_TOP_THRESHOLD = 350;

export function shouldShowScrollTop(scrollY: number): boolean {
  return scrollY > SCROLL_TOP_THRESHOLD;
}
