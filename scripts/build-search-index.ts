import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { readDocFileAsMarkdown, resolveDocPath } from "@/lib/doc-markdown"
import { getAllDocPaths } from "@/lib/docs"

export interface SearchIndexEntry {
  id: number
  slug: string
  title: string
  body: string
  section: string
}

const CONTENT_DIRECTORY = path.join(process.cwd(), "content")
const CONTENT_IMAGE_OUTPUT = path.join(process.cwd(), "public", "content-images")
const CONTENT_IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".avif"])

function copyContentImages(sourceDirectory: string, relativeDirectory = ""): number {
  let copied = 0
  const sourcePath = path.join(sourceDirectory, relativeDirectory)
  const outputPath = path.join(CONTENT_IMAGE_OUTPUT, relativeDirectory)

  for (const entry of fs.readdirSync(sourcePath, { withFileTypes: true })) {
    const relativePath = path.join(relativeDirectory, entry.name)

    if (entry.isDirectory()) {
      copied += copyContentImages(sourceDirectory, relativePath)
      continue
    }

    if (!entry.isFile() || !CONTENT_IMAGE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      continue
    }

    const destination = path.join(CONTENT_IMAGE_OUTPUT, relativePath)
    fs.mkdirSync(path.dirname(destination), { recursive: true })
    fs.copyFileSync(path.join(CONTENT_DIRECTORY, relativePath), destination)
    copied += 1
  }

  return copied
}

function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\\s+/gm, "")
    .replace(/\\x60\\x60\\x60[\\s\\S]*?\\x60\\x60\\x60/g, "")
    .replace(/\\x60([^\\x60]+)\\x60/g, "$1")
    .replace(/\\[([^\\]]+)]\\([^)]+\\)/g, "$1")
    .replace(/[*_~>]/g, "")
    .replace(/\\s+/g, " ")
    .trim()
}

async function buildSearchIndex() {
  const slugs = getAllDocPaths()
  const entries: SearchIndexEntry[] = []
  let id = 0

  for (const slug of slugs) {
    const fullPath = resolveDocPath(slug, slug === "")
    if (!fullPath) continue

    const raw = readDocFileAsMarkdown(fullPath)
    if (!raw) continue

    const { data, content } = matter(raw)

    let title = data.title as string | undefined
    if (!title) {
      const h1 = content.match(/^# (.+)$/m)
      title = h1 ? h1[1] : path.basename(slug)
    }

    const body = markdownToPlainText(content)
    const section = slug.split("/")[0] ?? ""

    entries.push({ id: id++, slug, title, body, section })
  }

  const outputPath = path.join(process.cwd(), "public", "search-index.json")
  fs.mkdirSync(path.dirname(outputPath), { recursive: true })
  fs.writeFileSync(outputPath, JSON.stringify(entries), "utf-8")

  const copiedImages = copyContentImages(CONTENT_DIRECTORY)
  console.log(`Search index built: ${entries.length} entries → ${outputPath}`)
  console.log(`Content images copied to public assets: ${copiedImages}`)
}

buildSearchIndex().catch((e) => {
  console.error("Failed to build search index:", e)
  process.exit(1)
})
