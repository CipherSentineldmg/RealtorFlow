// RealtorFlow build script — no dependencies, Node fs only.
// Reads seo-data.json + template.html, writes pages/<slug>.html, sitemap.xml, robots.txt
// relative to the repo root (the directory containing this file).
const fs = require("fs");
const path = require("path");

const root = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(root, "seo-data.json"), "utf8"));
const template = fs.readFileSync(path.join(root, "template.html"), "utf8");
const siteUrl = "https://ciphersentineldmg.github.io/RealtorFlow";

const pagesDir = path.join(root, "pages");
fs.mkdirSync(pagesDir, { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

data.forEach((item, i) => {
  const tips = (item.agent_tips || []).map((t) => "    <li>" + esc(t) + "</li>").join("\n");
  const related = [];
  for (let k = 1; k <= 6; k++) {
    const r = data[(i + k) % data.length];
    related.push('      <li><a href="' + esc(r.slug) + '.html">' + esc(r.niche) + " listing example</a></li>");
  }
  const html = template
    .replaceAll("{{TITLE}}", esc(item.title))
    .replaceAll("{{DESCRIPTION}}", esc(item.description))
    .replaceAll("{{KEYWORDS}}", esc((item.keywords || []).join(", ")))
    .replaceAll("{{SLUG}}", esc(item.slug))
    .replaceAll("{{NICHE}}", esc(item.niche))
    .replaceAll("{{CITY}}", esc(item.city))
    .replaceAll("{{STATE}}", esc(item.state))
    .replaceAll("{{TARGET_KEYWORD}}", esc(item.target_keyword))
    .replaceAll("{{PAGE_INTRO}}", esc(item.page_intro || ""))
    .replaceAll("{{EXAMPLE_HEADLINE}}", esc(item.example_headline || ""))
    .replaceAll("{{EXAMPLE_DESCRIPTION}}", esc(item.example_description || ""))
    .replaceAll("{{AGENT_TIPS}}", tips)
    .replaceAll("{{RELATED_LINKS}}", related.join("\n"));
  fs.writeFileSync(path.join(pagesDir, item.slug + ".html"), html, "utf8");
});

const urls = [siteUrl + "/", ...data.map((d) => siteUrl + "/pages/" + d.slug + ".html")];
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => "  <url><loc>" + esc(u) + "</loc></url>").join("\n") + "\n</urlset>\n";
fs.writeFileSync(path.join(root, "sitemap.xml"), sitemap, "utf8");

const robots = "User-agent: *\nAllow: /\nSitemap: " + siteUrl + "/sitemap.xml\n";
fs.writeFileSync(path.join(root, "robots.txt"), robots, "utf8");

console.log("Built " + data.length + " pages, sitemap.xml, robots.txt");
