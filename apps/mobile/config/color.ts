const RGBA = /^rgba\((\d+),\s*(\d+),\s*(\d+),\s*[\d.]+\)$/u;

// Native config plugins only parse hex, so rgba literals are converted here.
export function nativeColor(rgba: string) {
  const match = RGBA.exec(rgba);

  if (!match) throw new Error(`Expected an rgba() color, got ${rgba}`);

  return (
    "#" +
    match
      .slice(1, 4)
      .map((part) => Number(part).toString(16).padStart(2, "0"))
      .join("")
  );
}
