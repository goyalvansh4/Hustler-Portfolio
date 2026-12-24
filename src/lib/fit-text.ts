/* The two full-width lines (the name, the email address) are sized for the exact
   width of our font. If a browser ends up with a wider one, this scales the line
   down through --fit, so its last letters are never cut off. */
export const fitText = (row: HTMLElement) => {
  row.style.removeProperty("--fit");
  const first = row.firstElementChild as HTMLElement | null;
  const last = row.lastElementChild as HTMLElement | null;
  if (!first || !last) return;
  const text = last.offsetLeft + last.offsetWidth + parseFloat(getComputedStyle(last).marginRight) - first.offsetLeft;
  if (text > row.clientWidth * 1.015) row.style.setProperty("--fit", (row.clientWidth / text).toFixed(3));
};
