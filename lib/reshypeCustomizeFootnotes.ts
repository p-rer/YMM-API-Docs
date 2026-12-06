import { visit } from "unist-util-visit"
import { h } from "hastscript"

export function rehypeCustomizeFootnotes() {
  return (tree: any) => {
    visit(tree, "element", (node: any) => {
      if (
        node.tagName === "section" &&
        node.properties?.dataFootnotes !== undefined
      ) {
        node.children = node.children.filter(
          (child: any) =>
            !(
              child.type === "element" &&
              child.tagName === "h2"
            )
        )

        node.children.unshift(
          h("p", { className: ["text-xl font-semibold mt-8 mb-4"] }, "注釈")
        )
      }

      if (
        node.tagName === "a" &&
        node.properties?.dataFootnoteBackref !== undefined
      ) {
        node.children = [
          h(
            "svg",
            {
              xmlns: "http://www.w3.org/2000/svg",
              width: 16,
              height: 16,
              viewBox: "0 0 24 24",
              fill: "none",
              stroke: "currentColor",
              strokeWidth: 2,
              strokeLinecap: "round",
              strokeLinejoin: "round",
              ariaHidden: "true",
            },
            h("polyline", { points: "9 14 4 9 9 4" }),
            h("path", { d: "M20 20v-7a4 4 0 0 0-4-4H4" })
          ),
        ]
      }
    })
  }
}
