import type { ReactNode } from "react"
import { remark } from "remark"
import remarkGfm from "remark-gfm"
import remarkGithubAlerts from "remark-github-alerts"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import remarkNormalizeGithubAlerts from "./remarkNormalizeGithubAlerts"
import { hastToReact } from "./hast-to-react"

/**
 * Render model-generated Markdown through the same safe HAST-to-React boundary
 * used by documentation pages. Raw HTML is intentionally not enabled.
 */
export function markdownToReact(markdown: string): ReactNode {
  const processor = remark()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkNormalizeGithubAlerts)
    .use(remarkGithubAlerts)
    .use(remarkRehype)

  const tree = processor.runSync(processor.parse(markdown))
  return hastToReact(tree)
}
