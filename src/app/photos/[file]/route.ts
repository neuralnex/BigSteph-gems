import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * The starter photos are kept as text in /photos, because the repository only
 * carries text files. Each one is turned back into an image once, during the
 * build, and served as a static file from then on.
 *
 * Photos you add yourself do not need any of this: put them in /public and use
 * their address in the product.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const folder = path.join(process.cwd(), "photos");

/** Large photos are split: ring.webp.1.txt, ring.webp.2.txt, and so on. */
const PART = /\.(\d+)\.txt$/;

export async function generateStaticParams() {
  const parts = await readdir(folder);
  const files = new Set(parts.filter((part) => PART.test(part)).map((part) => part.replace(PART, "")));
  return [...files].map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: RouteContext<"/photos/[file]">) {
  const { file } = await params;
  const order = (part: string) => Number(PART.exec(part)?.[1]);
  const parts = (await readdir(folder))
    .filter((part) => part.replace(PART, "") === file)
    .sort((a, b) => order(a) - order(b));
  if (parts.length === 0) return new Response("Not found", { status: 404 });

  const text = await Promise.all(parts.map((part) => readFile(path.join(folder, part), "utf8")));
  return new Response(new Uint8Array(Buffer.from(text.join(""), "base64")), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
