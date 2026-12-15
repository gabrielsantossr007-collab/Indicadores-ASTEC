export function focusDashboardElement(id: string): void {
  const anchor = document.getElementById(id);
  if (!anchor) return;

  anchor.scrollIntoView({ behavior: "smooth", block: "center" });
  const target =
    (anchor.closest(".panel") as HTMLElement | null) ??
    (anchor.querySelector(".panel") as HTMLElement | null) ??
    anchor;
  target.classList.remove("astec-focus-flash");
  void target.offsetWidth;
  target.classList.add("astec-focus-flash");
  window.setTimeout(() => target.classList.remove("astec-focus-flash"), 1800);
}
