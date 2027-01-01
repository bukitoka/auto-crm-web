import { Plus } from "lucide-react"
import type { Metadata } from "next"
import { ExportButton } from "@/components/shared/export-button"
import { PageHeader } from "@/components/shared/page-header"
import { PaginationBar } from "@/components/shared/pagination-bar"
import { ParamSelect } from "@/components/shared/param-select"
import { SearchInput } from "@/components/shared/search-input"
import { Button } from "@/components/ui/button"
import { getCurrentUser } from "@/features/auth/api"
import { listCompanyOptions } from "@/features/companies/api"
import { listContactOptions } from "@/features/contacts/api"
import { dealsQueryFromParams, listDeals, listPipelines, listStages } from "@/features/deals/api"
import { DealFormDialog } from "@/features/deals/components/deal-form-dialog"
import { DealsCanvas } from "@/features/deals/components/deals-canvas"
import { DealsTable } from "@/features/deals/components/deals-table"
import { DealsViewToggle } from "@/features/deals/components/deals-view-toggle"
import { PipelineEditor } from "@/features/deals/components/pipeline-editor"
import { PipelineSwitcher } from "@/features/deals/components/pipeline-switcher"
import { withPipelineNames } from "@/features/deals/pipelines"
import { canManageWorkspace, canWriteCrm } from "@/features/users/roles"
import { getT } from "@/lib/i18n/server"
import { toOptions } from "@/lib/options"
import { getParam } from "@/lib/search-params"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()
  return { title: t("Deals") }
}

export default async function DealsPage({ searchParams }: PageProps<"/deals">) {
  const t = await getT()
  const params = await searchParams
  const { view, filters } = dealsQueryFromParams(params)

  const pipelines = await listPipelines()
  const pipeline =
    pipelines.find((item) => item.id === getParam(params, "pipeline")) ?? pipelines[0]
  const [user, deals, allStages, companies, contacts] = await Promise.all([
    getCurrentUser(),
    listDeals({ ...filters, pipeline_id: pipeline?.id }),
    listStages(),
    listCompanyOptions(),
    listContactOptions(),
  ])
  const stages = allStages.filter((stage) => stage.pipeline_id === pipeline?.id)
  const readOnly = !canWriteCrm(user)
  const canEditPipeline = view === "board" && canManageWorkspace(user)

  return (
    <>
      <PageHeader
        art="deal"
        title={t("Deals")}
        description={t("Track opportunities through your pipeline.")}
        actions={
          readOnly ? null : (
            <DealFormDialog
              stages={withPipelineNames(allStages)}
              initialValues={{ stage_id: stages[0]?.id }}
              companies={companies}
              contacts={contacts}
              trigger={
                <Button>
                  <Plus />
                  {t("New deal")}
                </Button>
              }
            />
          )
        }
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput placeholder={t("Search deals…")} />
        <PipelineSwitcher
          pipelines={pipelines}
          currentId={pipeline?.id ?? ""}
          canManage={canManageWorkspace(user)}
        />
        {view === "table" ? (
          <ParamSelect
            param="stage_id"
            allLabel={t("All stages")}
            options={toOptions(stages, (s) => s.name)}
          />
        ) : null}
        <div className="flex items-center gap-2 sm:ml-auto">
          {canEditPipeline ? <PipelineEditor stages={stages} /> : null}
          <ExportButton entity="deals" />
          <DealsViewToggle view={view} />
        </div>
      </div>
      {view === "board" ? (
        <>
          <DealsCanvas
            deals={deals.items}
            stages={stages}
            canEditPipeline={canEditPipeline}
            readOnly={readOnly}
          />
          {deals.total > deals.items.length ? (
            <p className="text-sm text-muted-foreground">
              {t(
                "Showing {length} of {total} deals. Use search or the table view to find the rest.",
                { length: deals.items.length, total: deals.total },
              )}
            </p>
          ) : null}
        </>
      ) : (
        <>
          <DealsTable deals={deals.items} stages={stages} readOnly={readOnly} />
          <PaginationBar
            pathname="/deals"
            searchParams={params}
            page={deals.page}
            size={deals.size}
            total={deals.total}
          />
        </>
      )}
    </>
  )
}
