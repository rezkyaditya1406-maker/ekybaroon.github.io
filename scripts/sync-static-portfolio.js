const fs = require("node:fs");
const path = require("node:path");

const root = process.cwd();
const destination = path.join(root, "public", "portfolio");
const files = ["style.css", "script.js", "rezky.jpg.png", "rezky2.jpg.png"];

fs.mkdirSync(destination, { recursive: true });

for (const file of files) {
  fs.copyFileSync(path.join(root, file), path.join(destination, file));
}

const sourceHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");
const localConfigScript = '<script src="supabase-config.js"></script>';
if (!sourceHtml.includes(localConfigScript)) {
  throw new Error("Could not find the static portfolio Supabase config script tag.");
}

const publicHtml = sourceHtml.replace(
  localConfigScript,
  '<script src="/api/portfolio-config"></script>'
);
fs.writeFileSync(path.join(destination, "index.html"), publicHtml);
