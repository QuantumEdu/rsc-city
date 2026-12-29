// Keep the display's clock. Carry the fraction of a refresh over to the next
// frame (especially at 90/144 Hz), but never repay time spent in another tab.
export function frameClock() {
  let touched = -Infinity, gap = -1, next = 0;
  return {
    touch(now) { touched = now; },
    get resting() { return gap >= 50; },
    draw(now, { hidden, focused = true, play, tween }) {
      if (hidden) { gap = -1; return false; }
      const interval = play ? 0 : !focused ? 1000 : tween || now - touched < 1000 ? 1000 / 60 : 50;
      if (interval !== gap) { gap = interval; next = now; }
      if (now + 0.5 < next) return false;
      next = (now - next >= gap ? now : next) + gap;
      return true;
    },
  };
}
