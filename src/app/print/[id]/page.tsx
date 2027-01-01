import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { PrintButton } from "@/features/billing/components/print-button"
import type { BillingDocument } from "@/features/billing/types"
import { ApiError, apiFetch } from "@/lib/api-client"
import { formatCurrency, formatDate } from "@/lib/format"
import { getT } from "@/lib/i18n/server"

async function load(id: string) {
  try {
    return await apiFetch<BillingDocument>(`/billing/${encodeURIComponent(id)}`)
  } catch (error) {
    if (error instanceof ApiError && [404, 422].includes(error.status)) notFound()
    throw error
  }
}

export async function generateMetadata({ params }: PageProps<"/print/[id]">): Promise<Metadata> {
  // The title is the file name the browser suggests for the PDF.
  return { title: (await load((await params).id)).number }
}

/** A quote or invoice on its own page, always on white paper. */
export default async function PrintPage({ params }: PageProps<"/print/[id]">) {
  const t = await getT()
  const document = await load((await params).id)
  const money = (value: number) => formatCurrency(value, document.currency)
  const quote = document.kind === "quote"

  return (
    <main className="mx-auto min-h-svh max-w-3xl space-y-8 bg-white p-8 text-neutral-900">
      <div className="flex justify-end">
        <PrintButton />
      </div>
      <header className="flex flex-wrap justify-between gap-6">
        <div>
          <p className="text-xl font-semibold">{document.seller_name}</p>
          <p className="text-sm whitespace-pre-line">{document.seller_details}</p>
        </div>
        <div className="text-right">
          <h1 className="text-2xl font-semibold">{quote ? t("Quote") : t("Invoice")}</h1>
          <p className="font-medium">{document.number}</p>
          <p className="text-sm">
            {t("Issued")}: {formatDate(document.issued_on, t.locale)}
          </p>
          {document.due_on ? (
            <p className="text-sm">
              {quote ? t("Valid until") : t("Due date")}: {formatDate(document.due_on, t.locale)}
            </p>
          ) : null}
        </div>
      </header>
      <section>
        <p className="text-sm text-neutral-500">{t("For")}</p>
        <p className="font-medium">{document.customer_name ?? document.deal_title}</p>
        <p className="text-sm">{document.customer_email}</p>
      </section>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">{t("Description")}</th>
            <th className="py-2 text-right">{t("Quantity")}</th>
            <th className="py-2 text-right">{t("Unit price")}</th>
            <th className="py-2 text-right">{t("Amount")}</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: a printed list never reorders
            <tr key={index} className="border-b">
              <td className="py-2">{item.description}</td>
              <td className="py-2 text-right tabular-nums">{item.quantity}</td>
              <td className="py-2 text-right tabular-nums">{money(item.unit_price)}</td>
              <td className="py-2 text-right tabular-nums">
                {money(Math.round(item.quantity * item.unit_price * 100) / 100)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto w-64 space-y-1 text-sm tabular-nums">
        <div className="flex justify-between">
          <dt>{t("Subtotal")}</dt>
          <dd>{money(document.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>
            {t("Tax")} ({document.tax_percent}%)
          </dt>
          <dd>{money(document.tax)}</dd>
        </div>
        <div className="flex justify-between border-t pt-1 text-base font-semibold">
          <dt>{t("Total")}</dt>
          <dd>{money(document.total)}</dd>
        </div>
      </dl>
      {document.notes ? <p className="text-sm whitespace-pre-line">{document.notes}</p> : null}
      {document.prepared_by ? (
        <p className="text-sm text-neutral-500">
          {t("Prepared by {name}", { name: document.prepared_by })}
        </p>
      ) : null}
    </main>
  )
}
