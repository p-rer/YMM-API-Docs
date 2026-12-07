import assert from "node:assert/strict"
import { renderToStaticMarkup } from "react-dom/server"
import { remark } from "remark"
import remarkParse from "remark-parse"
import remarkGfm from "remark-gfm"
import remarkGithubAlerts from "remark-github-alerts"
import remarkNormalizeGithubAlerts from "@/lib/remarkNormalizeGithubAlerts"
import remarkRehype from "remark-rehype"
import remarkSafeHtml from "@/lib/remarkSafeHtml"
import remarkWrapHeadings from "@/lib/remarkWrapHeadings"
import { hastToReact } from "@/lib/hast-to-react"
import { markdownToReact } from "@/lib/markdown-to-react"
import { resolveDocContributors } from "@/lib/doc-contributors"

async function main() {
  const markdown = [
    "## Stored content",
    "",
    "[unsafe link](javascript:alert(1))",
    "",
    "<details>",
    "<summary>Show example</summary>",
    "",
    "<script>alert(1)</script>",
    "<img src=x onerror=alert(1)>",
    "</details>",
    "",
    "<br/>",
    "",
    "> [!Tip]",
    "> Keep this information in mind.",
    "",
    "- [x] Completed item",
  ].join("\n")

  const processor = remark()
    .use(remarkParse)
    .use(remarkSafeHtml)
    .use(remarkGfm)
    .use(remarkNormalizeGithubAlerts)
    .use(remarkGithubAlerts)
    .use(remarkWrapHeadings)
    .use(remarkRehype)

  const tree = await processor.run(processor.parse(markdown))
  const html = renderToStaticMarkup(hastToReact(tree))

  assert.match(html, /<details>/, "allowlisted details element should remain")
  assert.match(html, /<summary>Show example<\/summary>/, "allowlisted summary should remain")
  assert.match(html, /id="doc-stored-content"/, "document IDs should be prefixed")
  assert.match(html, /<br\s*\/>/, "allowlisted br element should remain")
  assert.doesNotMatch(html, /<script\b/i, "script elements must not be rendered")
  assert.doesNotMatch(html, /onerror=/i, "event handler attributes must not be rendered")
  assert.doesNotMatch(html, /href="javascript:/i, "unsafe URL schemes must be removed")
  assert.doesNotMatch(html, /<img\b/i, "unapproved raw HTML elements must be removed")

  assert.match(html, /class="[^"]*markdown-alert markdown-alert-tip/, "GitHub alert classes should survive HAST-to-React conversion")
  assert.match(html, /markdown-alert-title/, "GitHub alert title class should survive")
  assert.match(html, /style="--oct-icon:url\(&quot;data:image\/svg\+xml;utf8,/, "the trusted inline alert icon should survive the style filter")
  assert.match(html, /<input\b/, "GFM task list checkboxes should be preserved")
  assert.match(html, /type="checkbox"/, "task list checkbox type should be preserved")
  assert.match(html, /checked=""?/, "checked task list state should be preserved")
  assert.match(html, /disabled=""?/, "task list checkbox disabled state should be preserved")

  const maliciousTree = {
    type: "element",
    tagName: "div",
    properties: {
      className: ["fixed", "inset-0", "markdown-alert-tip"],
      onClick: "alert(1)",
      dangerouslySetInnerHTML: { __html: "<script>alert(1)</script>" },
      style: "position:fixed;z-index:9999;background-image:url(javascript:alert(1))",
    },
    children: [
      { type: "element", tagName: "script", properties: {}, children: [{ type: "text", value: "alert(1)" }] },
      { type: "text", value: "safe text" },
    ],
  }
  const maliciousHtml = renderToStaticMarkup(hastToReact(maliciousTree))
  assert.match(maliciousHtml, /class="markdown-alert-tip"/, "known renderer classes should remain")
  assert.doesNotMatch(maliciousHtml, /fixed|inset-0|onClick|dangerouslySetInnerHTML|position:fixed|z-index|javascript:|<script/i, "unknown classes, attributes, styles, and elements must be removed")
  assert.match(maliciousHtml, /safe text/, "children of unsupported elements should be retained")

  const summaryHtml = renderToStaticMarkup(markdownToReact([
    "## Summary heading",
    "",
    "**Important** text",
    "",
    "- First item",
    "- Second item",
    "",
    String.fromCharCode(96) + "inline code" + String.fromCharCode(96),
    "",
    "> [!NOTE]",
    "> Note body",
    "",
    "<script>alert(1)</script>",
  ].join("\n")))
  assert.match(summaryHtml, /<h2>Summary heading<\/h2>/, "AI summary headings should be rendered as Markdown")
  assert.match(summaryHtml, /<strong>Important<\/strong>/, "AI summary emphasis should be rendered as Markdown")
  assert.match(summaryHtml, /<ul>/, "AI summary lists should be rendered as Markdown")
  assert.match(summaryHtml, /<code>inline code<\/code>/, "AI summary inline code should be rendered as Markdown")
  assert.match(summaryHtml, /markdown-alert-note/, "AI summary GitHub alerts should be rendered")
  assert.doesNotMatch(summaryHtml, /<script\b/i, "AI summary raw HTML must not be rendered")

  const authorMetadata = await resolveDocContributors(__filename, { author: "sample-author" })
  assert.equal(authorMetadata?.authors[0]?.name, "sample-author", "singular author metadata should be displayed")
  assert.equal(authorMetadata?.authors[0]?.github, "sample-author", "GitHub author handles should be linked")

  console.log("Stored-XSS rendering regression checks passed.")
}

void main()
