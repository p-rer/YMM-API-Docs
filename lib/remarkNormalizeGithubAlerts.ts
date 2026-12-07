import type { Plugin } from "unified"
import { visit } from "unist-util-visit"

const ALERT_TYPES = new Set(["NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION"])

/**
 * Normalize the case of GitHub alert markers before remark-github-alerts
 * processes the blockquote. Existing content uses both [!TIP] and [!Tip].
 */
const remarkNormalizeGithubAlerts: Plugin = () => (tree: any) => {
  visit(tree, "blockquote", (node: any) => {
    const firstParagraph = node.children?.[0]
    if (firstParagraph?.type !== "paragraph") return

    const marker = firstParagraph.children?.[0]
    if (marker?.type !== "text" || typeof marker.value !== "string") return

    const match = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*$/i.exec(marker.value)
    if (!match || !ALERT_TYPES.has(match[1].toUpperCase())) return

    marker.value = `[!${match[1].toUpperCase()}]`
  })
}

export default remarkNormalizeGithubAlerts
