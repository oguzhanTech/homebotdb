import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const listsDir = path.join(__dirname, "../data/lists");
const outFile = path.join(__dirname, "../data/lists.generated.json");

function toIsoDay(value) {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).trim();
}

function countWords(text) {
  return text
    .replace(/[#*_`>\[\]()]/g, " ")
    .split(/\s+/)
    .filter((word) => /[a-z0-9]/i.test(word)).length;
}

function loadLists() {
  if (!fs.existsSync(listsDir)) {
    fs.mkdirSync(listsDir, { recursive: true });
  }

  const files = fs
    .readdirSync(listsDir)
    .filter((file) => file.endsWith(".md") && file.toLowerCase() !== "readme.md")
    .sort();

  const notes = files.map((file) => {
    const raw = fs.readFileSync(path.join(listsDir, file), "utf8");
    const { data, content } = matter(raw);
    const slug = file.replace(/\.md$/, "");

    if (data.reviewedAt === undefined || String(data.reviewedAt).trim() === "") {
      throw new Error(`${file}: missing required frontmatter field "reviewedAt"`);
    }
    const reviewedAt = toIsoDay(data.reviewedAt);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(reviewedAt)) {
      throw new Error(`${file}: reviewedAt must be YYYY-MM-DD`);
    }

    const body = content.trim();
    if (body.includes("—")) {
      throw new Error(`${file}: em dash in editor note`);
    }
    if (/^#{1,2}\s/m.test(body)) {
      throw new Error(`${file}: editor note sits under the page H2, use ### or no headings`);
    }

    return { slug, content: body, wordCount: countWords(body), reviewedAt };
  });

  fs.writeFileSync(outFile, `${JSON.stringify(notes, null, 2)}\n`);
  console.log(`Built ${notes.length} list note(s) → data/lists.generated.json`);
}

loadLists();
