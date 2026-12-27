// Vercel entry point: /api/* and admin-uploaded images are rewritten here (see vercel.json).
import { handleApi, image } from "../server.js";

export default async function handler(req, res) {
  const url = new URL(req.url, "http://x");
  const id = url.searchParams.get("image") ?? url.pathname.match(/^\/images\/([a-z0-9-]+)\.jpg$/)?.[1];
  if (id) {
    const data = await image(id).catch(() => null);
    if (!data) return res.writeHead(404).end("Not found");
    return res.writeHead(200, { "Content-Type": "image/jpeg", "Cache-Control": "no-cache" }).end(data);
  }
  const path = url.searchParams.get("path");
  if (path !== null) { url.pathname = "/api/" + path; url.searchParams.delete("path"); }
  return handleApi(req, res, url);
}