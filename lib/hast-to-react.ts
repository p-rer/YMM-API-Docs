import { createElement, Fragment, type ReactNode } from "react"

type HastNode = {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HastNode[]
}

/**
 * This renderer is a security boundary between plugin-generated HAST and React.
 *
 * Keep the element set closed, and validate attributes by element rather than
 * forwarding arbitrary HAST properties. Unknown elements are unwrapped so
 * their readable children survive; unknown attributes are discarded.
 */
const ALLOWED_TAGS = new Set([
  "a", "abbr", "article", "blockquote", "br", "caption", "code", "dd", "del",
  "details", "div", "dl", "dt", "em", "figcaption", "figure", "h1", "h2", "h3",
  "h4", "h5", "h6", "hr", "img", "input", "li", "ol", "p", "pre", "section", "strong",
  "summary", "sup", "sub", "table", "tbody", "td", "th", "thead", "tr", "ul",
  "span", "svg", "path", "polyline", "math", "maction", "maligngroup", "malignmark", "menclose", "merror",
  "mfenced", "mfrac", "mglyph", "mi", "mlabeledtr", "mlongdiv", "mmultiscripts",
  "mn", "mo", "mover", "mpadded", "mphantom", "mprescripts", "mroot", "mrow",
  "ms", "mscarries", "mscarry", "msgroup", "msline", "mspace", "msqrt", "msrow",
  "mstack", "mstyle", "msub", "msubsup", "msup", "mtable", "mtd", "mtext", "mtr",
  "munder", "munderover", "semantics", "annotation", "annotation-xml",
])

const GLOBAL_ATTRIBUTES = new Set([
  "id", "class", "className", "title", "lang", "dir", "role", "tabIndex",
])

const TAG_ATTRIBUTES: Record<string, Set<string>> = {
  a: new Set(["href", "target", "rel", "ariaLabel"]),
  img: new Set(["src", "alt", "width", "height"]),
  input: new Set(["type", "checked", "disabled"]),
  details: new Set(["open"]),
  ol: new Set(["start"]),
  td: new Set(["align", "colSpan", "rowSpan"]),
  th: new Set(["align", "colSpan", "rowSpan", "scope"]),
  svg: new Set(["xmlns", "viewBox", "width", "height", "fill", "stroke", "strokeWidth", "strokeLinecap", "strokeLinejoin"]),
  path: new Set(["d", "fill", "stroke", "strokeWidth", "strokeLinecap", "strokeLinejoin"]),
  polyline: new Set(["points", "fill", "stroke", "strokeWidth", "strokeLinecap", "strokeLinejoin"]),
  math: new Set(["display", "mathBackground", "mathColor", "mathVariant"]),
  maction: new Set(["actiontype", "selection"]),
  mfrac: new Set(["linethickness"]),
  mi: new Set(["mathvariant"]),
  mo: new Set(["accent", "fence", "largeOp", "lspace", "maxsize", "minsize", "movableLimits", "rspace", "separator", "stretchy", "symmetric"]),
  mover: new Set(["accent"]),
  munder: new Set(["accentUnder"]),
  munderover: new Set(["accent", "accentUnder"]),
  mpadded: new Set(["depth", "height", "lspace", "voffset", "width"]),
  mspace: new Set(["depth", "height", "width"]),
  mstyle: new Set(["displaystyle", "scriptlevel", "mathbackground", "mathcolor", "mathvariant"]),
  mtable: new Set(["align", "columnalign", "columnlines", "rowlines"]),
  mtd: new Set(["columnalign", "rowalign", "rowSpan", "colSpan"]),
  mtr: new Set(["columnalign", "rowalign"]),
  annotation: new Set(["encoding"]),
  "annotation-xml": new Set(["encoding"]),
}

const PROPERTY_NAME_MAP: Record<string, string> = {
  accentUnder: "accentunder",
  ariaAtomic: "aria-atomic",
  ariaBusy: "aria-busy",
  ariaChecked: "aria-checked",
  ariaControls: "aria-controls",
  ariaCurrent: "aria-current",
  ariaDescribedBy: "aria-describedby",
  ariaDisabled: "aria-disabled",
  ariaExpanded: "aria-expanded",
  ariaHidden: "aria-hidden",
  ariaInvalid: "aria-invalid",
  ariaLabel: "aria-label",
  ariaLabelledBy: "aria-labelledby",
  ariaLevel: "aria-level",
  ariaLive: "aria-live",
  ariaPressed: "aria-pressed",
  ariaSelected: "aria-selected",
  ariaSort: "aria-sort",
  ariaValueMax: "aria-valuemax",
  ariaValueMin: "aria-valuemin",
  ariaValueNow: "aria-valuenow",
  ariaValueText: "aria-valuetext",
  largeOp: "largeop",
  mathBackground: "mathbackground",
  mathColor: "mathcolor",
  mathVariant: "mathvariant",
  movableLimits: "movablelimits",
  strokeLinecap: "stroke-linecap",
  strokeLinejoin: "stroke-linejoin",
  strokeWidth: "stroke-width",
  viewBox: "viewBox",
  xmlnsXLink: "xmlns:xlink",
}

const SAFE_CLASS_NAMES = new Set([
  "markdown-alert", "markdown-alert-title", "octicon", "shiki", "line",
  "highlighted", "diff", "add", "remove", "contains-task-list", "task-list-item",
  "footnotes", "sr-only", "footnote-ref", "footnote-backref", "data-footnote-backref",
  "katex", "katex-display", "katex-html", "katex-mathml", "mord", "mop", "mbin",
  "mrel", "mopen", "mclose", "mpunct", "minner", "mspace", "mtight", "mfrac",
  "frac-line", "sqrt", "root", "strut", "vlist", "vlist-t", "vlist-r", "vlist-s",
  "pstrut", "sizing", "reset-size", "delimsizing", "nulldelimiter", "text",
  "mathnormal", "mathit", "mathrm", "mathbf", "mathbb", "mathcal", "mathfrak",
  "mathscr", "mathsf", "mathtt", "amsrm", "amsbsy", "amscal", "amsfonts",
  "accent", "accent-body", "overlay", "svg-align", "enclosing", "cancel",
  "stretchy", "arraycolsep", "cd-arrow", "tag", "eqn-num", "base", "hide-tail",
])

function filterClassNames(value: unknown): string | undefined {
  const values = Array.isArray(value) ? value : typeof value === "string" ? value.split(/\s+/) : []
  const safe = values
    .filter((item): item is string => typeof item === "string")
    .filter((name) =>
      SAFE_CLASS_NAMES.has(name) ||
      /^(?:katex(?:-[a-z0-9_-]+)?|mord|mop|mbin|mrel|mopen|mclose|mpunct|minner|mspace|mtight|mfrac|frac-line|sqrt|root|strut|vlist(?:-t\d*)?(?:-r|-s)?|pstrut|sizing|reset-size\d*|size\d+|fontsize-\d+|delimsizing|delim-size\d+|nulldelimiter|text|math[a-z]+|ams[a-z]+|accent(?:-body)?|overlay|svg-align|enclosing|cancel|stretchy|arraycolsep|cd-arrow|tag|eqn-num|base|hide-tail|op-(?:symbol|limits|nolimits)|large-op|small-op|col-align-[clr])$/.test(name) ||
      /^octicon-[a-z-]+$/.test(name) ||
      /^language-[a-z\d_+-]+$/i.test(name) ||
      /^fontsize-\d+$/.test(name) ||
      /^delim-size\d+$/.test(name) ||
      /^col-align-[clr]$/.test(name) ||
      /^vlist-t\d+$/.test(name),
    )
  return safe.length ? [...new Set(safe)].join(" ") : undefined
}

function parseStyle(value: unknown, tagName: string): Record<string, string> | undefined {
  const entries: [string, string][] = []

  if (typeof value === "string") {
    // The alert plugin embeds an SVG data URI whose MIME metadata contains a
    // semicolon. Extract this one trusted declaration before splitting CSS.
    const alertIcon = value.match(/--oct-icon\s*:\s*(url\("data:image\/svg\+xml;utf8,[^"()<>]*"\))/i)
    if (alertIcon) {
      entries.push(["--oct-icon", alertIcon[1]])
    }

    const remaining = alertIcon ? value.replace(alertIcon[0], "") : value
    for (const declaration of remaining.split(";")) {
      const separator = declaration.indexOf(":")
      if (separator <= 0) continue
      entries.push([
        declaration.slice(0, separator).trim(),
        declaration.slice(separator + 1).trim(),
      ])
    }
  } else if (value && typeof value === "object" && !Array.isArray(value)) {
    for (const [property, cssValue] of Object.entries(value)) {
      if (typeof cssValue === "string" || typeof cssValue === "number") {
        entries.push([property, String(cssValue)])
      }
    }
  } else {
    return undefined
  }

  const allowedProperties = new Set([
    "color", "backgroundColor", "fontStyle", "fontWeight", "textDecoration",
    "textDecorationLine", "opacity", "display", "whiteSpace", "tabSize",
    "lineHeight", "margin", "marginTop", "marginBottom", "marginLeft", "marginRight", "padding",
    "verticalAlign", "border", "borderRadius", "fontSize", "width", "height",
  ])
  const style: Record<string, string> = {}

  for (const [property, cssValue] of entries) {
    const normalizedProperty = property.startsWith("--")
      ? property
      : property.replace(/-([a-z])/g, (_, char: string) => char.toUpperCase())

    const isShikiVariable = /^--shiki-[a-z\d_-]+$/i.test(normalizedProperty)
    const isAlertIcon = tagName === "span" &&
      normalizedProperty === "--oct-icon" &&
      /^url\("data:image\/svg\+xml;utf8,[^"()<>]*"\)$/i.test(cssValue)

    if (
      (!allowedProperties.has(normalizedProperty) && !isShikiVariable && !isAlertIcon) ||
      cssValue.length === 0 ||
      cssValue.length > 12000 ||
      /expression\s*\(|@import|javascript:/i.test(cssValue) ||
      /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(cssValue) ||
      (/url\s*\(/i.test(cssValue) && !isAlertIcon)
    ) {
      continue
    }
    style[normalizedProperty] = cssValue
  }

  return Object.keys(style).length > 0 ? style : undefined
}

function isSafeUrl(value: string, kind: "href" | "src"): boolean {
  const url = value.trim()
  if (!url || /[\u0000-\u001f\u007f\\]/.test(url) || /^(?:javascript|vbscript|data):/i.test(url)) return false
  const scheme = /^([a-z][a-z\d+.-]*):/i.exec(url)?.[1]?.toLowerCase()
  if (!scheme) return true
  if (kind === "src") return scheme === "http" || scheme === "https"
  return scheme === "http" || scheme === "https" || scheme === "mailto" || scheme === "tel"
}

function isSafeAriaOrDataAttribute(name: string): boolean {
  return /^aria-[a-z][a-z-]*$/i.test(name) ||
    /^data-[a-z][a-z\d_.:-]*$/i.test(name) ||
    /^aria[A-Z]/.test(name) ||
    /^data[A-Z]/.test(name)
}

function toReactProperties(
  properties: Record<string, unknown> = {},
  tagName: string,
): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  const tagAttributes = TAG_ATTRIBUTES[tagName] ?? new Set<string>()

  for (const [name, rawValue] of Object.entries(properties)) {
    if (/^on/i.test(name)) continue

    if (name === "class" || name === "className") {
      const className = filterClassNames(rawValue)
      if (className) result.className = className
      continue
    }

    if (name === "id") {
      if (typeof rawValue === "string" && rawValue.length <= 200) result.id = `doc-${rawValue}`
      continue
    }

    if (name === "style") {
      if (!["span", "code", "pre", "div", "svg", "path"].includes(tagName)) continue
      const style = parseStyle(rawValue, tagName)
      if (style) result.style = style
      continue
    }

    const attributeName = PROPERTY_NAME_MAP[name] ?? name
    if (!GLOBAL_ATTRIBUTES.has(name) && !tagAttributes.has(name) && !isSafeAriaOrDataAttribute(name)) {
      continue
    }

    if (name === "href" || name === "src") {
      if (typeof rawValue !== "string" || !isSafeUrl(rawValue, name)) continue
      result[name] = name === "href" && rawValue.startsWith("#")
        ? `#doc-${rawValue.slice(1)}`
        : rawValue
      continue
    }

    if (name === "target") {
      if (rawValue === "_blank" || rawValue === "_self") result.target = rawValue
      continue
    }

    if (name === "rel") {
      const values = Array.isArray(rawValue) ? rawValue : typeof rawValue === "string" ? rawValue.split(/\s+/) : []
      const safe = values.filter((value): value is string =>
        typeof value === "string" && /^(?:noopener|noreferrer|nofollow|external)$/i.test(value),
      )
      if (safe.length) result.rel = [...new Set(safe)].join(" ")
      continue
    }

    if (name === "type") {
      if (tagName === "input" && rawValue === "checkbox") result.type = "checkbox"
      continue
    }

    if (name === "checked" || name === "disabled" || name === "open") {
      if (rawValue === true) result[name] = true
      continue
    }

    if (name === "align") {
      if (["left", "center", "right", "justify"].includes(String(rawValue))) result.align = rawValue
      continue
    }

    if (name === "tabIndex") {
      if (rawValue === 0 || rawValue === -1) result.tabIndex = rawValue
      continue
    }

    if (isSafeAriaOrDataAttribute(name)) {
      const safeValue = Array.isArray(rawValue) ? rawValue.join(" ") : rawValue
      if (typeof safeValue === "string" || typeof safeValue === "number" || typeof safeValue === "boolean") {
        result[attributeName] = safeValue
      } else if (safeValue === true && name.startsWith("data")) {
        result[attributeName] = ""
      }
      continue
    }

    if (name === "width" || name === "height") {
      if (typeof rawValue === "number" && Number.isFinite(rawValue) && rawValue >= 0 && rawValue <= 100000) {
        result[attributeName] = rawValue
      } else if (typeof rawValue === "string" && /^\\d+(?:\\.\\d+)?(?:px|em|rem|ex|%|pt)?$/.test(rawValue)) {
        result[attributeName] = rawValue
      }
      continue
    }

    if (name === "start" || name === "colSpan" || name === "rowSpan") {
      const number = typeof rawValue === "number" ? rawValue : Number(rawValue)
      if (Number.isInteger(number) && number >= 0 && number <= 100000) result[attributeName] = number
      continue
    }

    if (name === "scope") {
      if (["row", "col", "rowgroup", "colgroup"].includes(String(rawValue))) result.scope = rawValue
      continue
    }

    if (name === "xmlns" || name === "encoding" || name === "lang" || name === "dir" || name === "role" || name === "title") {
      if (typeof rawValue === "string" && rawValue.length <= 500) result[attributeName] = rawValue
      continue
    }

    if (name === "value" || name === "name" || name === "cite" || name === "summary") {
      if (typeof rawValue === "string" && rawValue.length <= 1000) result[attributeName] = rawValue
      continue
    }

    if (typeof rawValue === "string" || typeof rawValue === "number" || typeof rawValue === "boolean") {
      result[attributeName] = rawValue
    }
  }

  if (tagName === "input" && result.type !== "checkbox") {
    return {}
  }

  if (tagName === "a" && result.target === "_blank") {
    const rel = new Set(String(result.rel ?? "").split(/\s+/).filter(Boolean))
    rel.add("noopener")
    rel.add("noreferrer")
    result.rel = [...rel].join(" ")
  }

  return result
}

function renderNode(node: HastNode, key?: number): ReactNode {
  if (node.type === "text") return node.value ?? ""
  if (node.type === "root") {
    return createElement(
      Fragment,
      null,
      ...(node.children ?? []).map((child, index) => renderNode(child, index)),
    )
  }

  if (node.type !== "element" || !node.tagName) return null

  const tagName = node.tagName.toLowerCase()
  if (!ALLOWED_TAGS.has(tagName)) {
    return (node.children ?? []).map((child, index) => renderNode(child, index))
  }

  if (tagName === "input" && node.properties?.type !== "checkbox") return null

  const properties = toReactProperties(node.properties, tagName)
  if (key !== undefined) properties.key = key

  return createElement(
    tagName,
    properties,
    ...(node.children ?? []).map((child, index) => renderNode(child, index)),
  )
}

export function hastToReact(tree: unknown): ReactNode {
  return renderNode(tree as HastNode)
}
