/** Floating arrow appears after roughly one screen of scrolling. */
export const SCROLL_TOP_SCREENS = 0.9;
/** Small settle delay so fast scrolling doesn't make the arrow blink. */
export const SCROLL_TOP_DELAY_MS = 160;

/** The floating arrow and the footer's back-to-top button never show together. */
export function shouldShowScrollTop(scrollY: number, viewportHeight: number, footerVisible: boolean): boolean {
  return !footerVisible && scrollY > viewportHeight * SCROLL_TOP_SCREENS;
}
