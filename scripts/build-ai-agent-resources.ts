import fs from "fs"
import path from "path"
import matter from "gray-matter"
import { dump, load } from "js-yaml"
import { getAllDocPaths } from "@/lib/docs"
import { resolveDocPath } from "@/lib/doc-markdown"
import { SITE_URL, SITE_TITLE, SITE_DESCRIPTION } from "@/lib/siteSetting"

const CONTENT_DIRECTORY = path.join(process.cwd(), "content")
const OUTPUT_DIRECTORY = path.join(process.cwd(), "public")
const SOURCE_OUTPUT_DIRECTORY = path.join(OUTPUT_DIRECTORY, "ai-content")

type DocumentEntry = {
  title: string
  summary: string
  section: string
  format: "markdown" | "yaml"
  page: string
  source: string
}

function plainText(markdown: string): string {
  return markdown
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/\x60{3}[\s\S]*?\x60{3}/g, "")
    .replace(/\x60([^\x60]+)\x60/g, "$1")
    .replace(/\[([^\]]+)]\([^)]+\)/g, "$1")
    .replace(/[*_~>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
}

function metadataFor(raw: string, fullPath: string) {
  const extension = path.extname(fullPath).toLowerCase()
  const isYaml = extension === ".yaml" || extension === ".yml"
  const { data, content } = matter(raw)
  let yaml: Record<string, unknown> = {}

  if (isYaml) {
    try {
      const parsed = load(raw)
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        yaml = parsed as Record<string, unknown>
      }
    } catch {
      // Keep malformed source accessible; use path-derived metadata.
    }
  }

  const filename = path.basename(fullPath, extension)
  const heading = content.match(/^#\s+(.+)$/m)?.[1]
  return {
    title: String(data.title || yaml.name || heading || (filename === "index" ? path.basename(path.dirname(fullPath)) : filename)),
    summary: String(data.description || yaml.summary || plainText(content).slice(0, 240) || "No summary available."),
    format: isYaml ? "yaml" as const : "markdown" as const,
  }
}

function copySourceFiles(relativeDirectory = ""): number {
  let count = 0
  const sourceDirectory = path.join(CONTENT_DIRECTORY, relativeDirectory)

  for (const entry of fs.readdirSync(sourceDirectory, { withFileTypes: true })) {
    const relativePath = path.join(relativeDirectory, entry.name)
    if (entry.isDirectory()) {
      count += copySourceFiles(relativePath)
      continue
    }
    if (!entry.isFile() || !/\.(md|yaml|yml)$/i.test(entry.name)) continue

    const destination = path.join(SOURCE_OUTPUT_DIRECTORY, relativePath)
    fs.mkdirSync(path.dirname(destination), { recursive: true })
    fs.copyFileSync(path.join(CONTENT_DIRECTORY, relativePath), destination)
    count += 1
  }
  return count
}

function build() {
  fs.mkdirSync(OUTPUT_DIRECTORY, { recursive: true })
  const documents: DocumentEntry[] = []

  for (const slug of [...new Set(getAllDocPaths())].sort((a, b) => a.localeCompare(b))) {
    const fullPath = resolveDocPath(slug, slug === "")
    if (!fullPath) continue

    const raw = fs.readFileSync(fullPath, "utf8")
    const relativeSource = path.relative(CONTENT_DIRECTORY, fullPath).split(path.sep).join("/")
    documents.push({
      ...metadataFor(raw, fullPath),
      section: slug.split("/")[0] || "home",
      page: slug ? `/${slug}/` : "/",
      source: `/ai-content/${relativeSource}`,
    })
  }

  const groups = new Map<string, DocumentEntry[]>()
  for (const document of documents) {
    const entries = groups.get(document.section) ?? []
    entries.push(document)
    groups.set(document.section, entries)
  }

  const lines = [
    `# ${SITE_TITLE}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "Entry point for AI agents and automated documentation readers. The documentation language is Japanese; API identifiers and code retain their original spelling.",
    "",
    "## Usage",
    "",
    "- Prefer the canonical page URL for rendered documentation and examples.",
    "- Prefer the raw source URL for exact Markdown or YAML structure. API reference source files are YAML.",
    "- Fetch only documents relevant to the task instead of downloading the entire corpus.",
    "- This is unofficial documentation. Verify version-sensitive behavior against the installed YMM4 assemblies and the application.",
    "- Do not infer undocumented API behavior from names alone.",
    "",
    "## Machine-readable catalog",
    "",
    `- [AI document index (YAML)](${SITE_URL}/ai-index.yaml)`,
    "",
  ]

  for (const [section, entries] of groups) {
    lines.push(`## ${section}`, "")
    for (const entry of entries) {
      lines.push(`- [${entry.title}](${SITE_URL}${entry.page}): ${entry.summary}`)
      lines.push(`  - Source: [${entry.format.toUpperCase()}](${SITE_URL}${entry.source})`)
    }
    lines.push("")
  }

  fs.writeFileSync(path.join(OUTPUT_DIRECTORY, "llms.txt"), lines.join("\n").trimEnd() + "\n", "utf8")
  fs.writeFileSync(path.join(OUTPUT_DIRECTORY, "ai-index.yaml"), dump({
    schemaVersion: 1,
    site: { title: SITE_TITLE, description: SITE_DESCRIPTION, url: SITE_URL, language: "ja" },
    schema: {
      documents: {
        title: "Human-readable document title",
        summary: "Short description of the document content",
        section: "Top-level documentation section",
        format: "Source format: markdown or yaml",
        page: "Canonical rendered page URL path",
        source: "Static raw source URL path",
      },
    },
    usage: "Fetch only relevant documents. Prefer source for exact Markdown/YAML and page for rendered documentation.",
    documents,
  }, { noRefs: true, lineWidth: 120 }), "utf8")

  const sourceFiles = copySourceFiles()
  console.log(`AI agent resources built: ${documents.length} documents, ${sourceFiles} raw source files`)
}

build()
