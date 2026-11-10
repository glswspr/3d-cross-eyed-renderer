// Serves the prototypes on the local network, with no caching, because a browser that keeps a
// page will show yesterday's geometry and every judgement made on it will be wrong.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.argv[2] ?? 8100);
const KINDS = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json",
	".png": "image/png",
	".jpg": "image/jpeg",
	".svg": "image/svg+xml",
};

http.createServer((request, response) => {
	const url = new URL(request.url, "http://localhost");
	const wanted = path.resolve(ROOT, "." + decodeURIComponent(url.pathname));
	if (!wanted.startsWith(ROOT)) {
		response.writeHead(403).end("no");
		return;
	}

	const file = fs.existsSync(wanted) && fs.statSync(wanted).isDirectory()
		? path.join(wanted, "index.html")
		: wanted;
	if (!fs.existsSync(file)) {
		response.writeHead(404, { "content-type": "text/plain" }).end("no such page");
		return;
	}

	response.writeHead(200, {
		"content-type": KINDS[path.extname(file)] ?? "application/octet-stream",
		"cache-control": "no-store",
	});
	fs.createReadStream(file).pipe(response);
}).listen(PORT, "0.0.0.0", () => {
	console.log(`stereo prototypes on http://localhost:${PORT}`);
});
