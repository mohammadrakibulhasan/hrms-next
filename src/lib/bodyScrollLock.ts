/**
 * Prevent page scroll behind modals / overlays.
 * Theme SCSS sets `html { overflow-y: scroll !important; }`; plain inline styles lose to that rule,
 * so we must use `setProperty(..., 'important')`.
 */
export function lockDocumentScroll(): () => void {
  const html = document.documentElement;
  const body = document.body;

  html.style.setProperty("overflow-y", "hidden", "important");
  body.style.setProperty("overflow", "hidden", "important");

  return () => {
    html.style.removeProperty("overflow-y");
    body.style.removeProperty("overflow");
  };
}
