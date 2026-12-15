import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";

const NEWS_DIR = path.join(process.cwd(), "news");

const MIME_MAP: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

function isPathInside(parent: string, child: string) {
  const normalizedParent = path.resolve(parent) + path.sep;
  const normalizedChild = path.resolve(child);
  return normalizedChild.startsWith(normalizedParent);
}

// Assets live in the repo and authors edit them in place, so the URL is stable
// while the bytes are not. `immutable` was wrong here: browsers cached an old
// image for a year and never revalidated. Short max-age + ETag keeps caching
// cheap (revalidation is a 304) and lets a replaced file show up promptly.
const CACHE_CONTROL = "public, max-age=3600, must-revalidate";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string; file: string[] }> },
) {
  const { slug, file } = await params;
  if (!slug || !file || file.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const filePath = path.join(NEWS_DIR, slug, ...file);

  if (!isPathInside(NEWS_DIR, filePath) || !fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_MAP[ext] || "application/octet-stream";
  const stat = await fs.promises.stat(filePath);
  const etag = `"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;

  if (request.headers.get("if-none-match") === etag) {
    return new NextResponse(null, {
      status: 304,
      headers: { ETag: etag, "Cache-Control": CACHE_CONTROL },
    });
  }

  const data = await fs.promises.readFile(filePath);

  return new NextResponse(data, {
    status: 200,
    headers: {
      "Content-Type": mime,
      "Cache-Control": CACHE_CONTROL,
      ETag: etag,
    },
  });
}
