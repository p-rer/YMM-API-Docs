import type React from "react"
import { DocsBreadcrumbs } from "@/components/DocsBreadcrumbs"
import { LastUpdated } from "@/components/LastUpdated"
import { DocContributorsList } from "@/components/DocContributorsList"
import { PrevNextNav } from "@/components/PrevNextNav"
import { AiSummary } from "@/components/AiSummary"
import { CodeCopyButtons } from "@/components/CodeCopyButtons"
import { InternalLinkPreview } from "@/components/InternalLinkPreview"
import { DocsLayoutClient } from "@/components/DocsLayoutClient"
import type { DocContributors } from "@/lib/doc-contributors"
import { Github } from "lucide-react"
import {
  GITHUB_REPO_BRANCH,
  GITHUB_REPO_NAME,
  GITHUB_REPO_USERNAME,
  IS_GITHUB_REPO_EDITABLE,
} from "@/lib/siteSetting"

interface TocItem {
  depth: number
  text: string
  id: string
}

interface DocsLayoutProps {
  children: React.ReactNode
  toc: TocItem[]
  title: string
  sourcePath: string
  lastUpdated: Date
  contributors?: DocContributors | null
  breadcrumbs: { label: string; href: string | null }[]
  prevNext?: {
    prev?: { slug: string; title: string }
    next?: { slug: string; title: string }
  }
  articleId: string | null
  showSummary: boolean
}

export function DocsLayout({
  children,
  toc,
  title,
  sourcePath,
  lastUpdated,
  contributors,
  breadcrumbs,
  prevNext,
  articleId,
  showSummary,
}: DocsLayoutProps) {
  const githubEditUrl = IS_GITHUB_REPO_EDITABLE
    ? `https://github.com/${GITHUB_REPO_USERNAME}/${GITHUB_REPO_NAME}/edit/${GITHUB_REPO_BRANCH}/${sourcePath
        .split("/")
        .map(encodeURIComponent)
        .join("/")}`
    : null

  return (
    <div className="flex min-h-dvh flex-col">
      <DocsLayoutClient title={title} toc={toc} githubEditUrl={githubEditUrl} />

      <main className="flex-1 w-full pl-0 lg:pl-64 xl:pr-64">
        <div className="mx-auto max-w-3xl px-4 py-6 lg:px-8 lg:py-8">
          <div className="min-h-[calc(100dvh-10rem)] relative">
            <DocsBreadcrumbs breadcrumbs={breadcrumbs} />
            <div className="mb-8">
              <div className="flex items-center">
                <h1 className="hidden lg:block min-w-0 flex-1 wrap-break-word text-3xl font-bold tracking-tight">
                  {title}
                </h1>
                {githubEditUrl && (
                  <div className="hidden lg:flex items-center gap-2 m-4">
                    <a
                      href={githubEditUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground"
                      aria-label="Edit documentation source on GitHub"
                    >
                      <Github className="h-5 w-5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
              <LastUpdated lastUpdated={lastUpdated} />
              <DocContributorsList contributors={contributors} />
            </div>

            {showSummary && articleId && <AiSummary articleId={articleId} />}
            <div className="prose prose-slate dark:prose-invert max-w-none wrap-break-word" data-doc-content>
              {children}
            </div>
            <PrevNextNav prevNext={prevNext} />
          </div>
        </div>
      </main>

      <CodeCopyButtons />
      <InternalLinkPreview />
    </div>
  )
}
