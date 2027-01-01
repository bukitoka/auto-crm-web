import type { Metadata } from "next"
import { EmptyState } from "@/components/shared/empty-state"
import { PageHeader } from "@/components/shared/page-header"
import { globalSearch } from "@/features/search/api"
import { SearchResults } from "@/features/search/components/search-results"
import { getT } from "@/lib/i18n/server"
import { getParam } from "@/lib/search-params"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Search") }
}

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const t = await getT()
  const query = getParam(await searchParams, "q")?.trim()

  if (!query) {
    return (
      <EmptyState
        kind="search"
        title={t("Search your CRM")}
        description={t("Use the search box in the header to find contacts, companies and deals.")}
      />
    )
  }

  const results = await globalSearch(query)
  return (
    <>
      <PageHeader art="search" title={t("Results for “{query}”", { query })} />
      <SearchResults results={results} />
    </>
  )
}
