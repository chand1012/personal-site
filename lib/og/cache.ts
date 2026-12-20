import { getThemeFromRequest, type Theme } from "./theme";

const ttlSeconds = 300;

// Each route has just two possible images. Share the pending render too,
// so simultaneous crawler requests only rasterize a theme once.
export function cachedImage(render: (theme: Theme) => Promise<Response>) {
  const entries = new Map<
    Theme,
    { expires: number; png: Promise<ArrayBuffer> }
  >();
  return async function GET(request: Request) {
    const theme = getThemeFromRequest(request);
    let entry = entries.get(theme);
    if (!entry || entry.expires <= Date.now()) {
      const png = render(theme).then((response) => {
        if (!response.ok) throw new Error("OG image rendering failed");
        return response.arrayBuffer();
      });
      entry = { expires: Date.now() + ttlSeconds * 1000, png };
      entries.set(theme, entry);
      png.catch(() => {
        if (entries.get(theme)?.png === png) entries.delete(theme);
      });
    }
    const bytes = await entry.png;
    const remaining = Math.max(
      0,
      Math.floor((entry.expires - Date.now()) / 1000),
    );
    return new Response(bytes, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": `public, max-age=${remaining}`,
      },
    });
  };
}
