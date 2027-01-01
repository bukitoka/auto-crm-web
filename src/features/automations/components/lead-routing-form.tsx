"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useTransition } from "react"
import { Controller, useForm } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import type { ActionResult } from "@/lib/action-result"
import { useT } from "@/lib/i18n/client"
import { toastResult } from "@/lib/toast-result"
import { type LeadRoutingValues, leadRoutingSchema } from "../schemas"

export function LeadRoutingForm({
  settings,
  save,
}: {
  settings: LeadRoutingValues
  save: (values: LeadRoutingValues) => Promise<ActionResult<unknown>>
}) {
  const t = useT()
  const [pending, start] = useTransition()
  const form = useForm<LeadRoutingValues>({
    resolver: zodResolver(leadRoutingSchema),
    defaultValues: settings,
  })
  const hoursError = form.formState.errors.response_hours

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("Lead routing")}</CardTitle>
        <CardDescription>
          {t("Distribute new integration leads that arrive without an owner.")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          noValidate
          onSubmit={form.handleSubmit((values) =>
            start(async () => {
              toastResult(await save(values), "Lead routing saved")
            }),
          )}
          className="flex flex-wrap items-end gap-x-6 gap-y-4"
        >
          <Field orientation="horizontal" className="w-fit pb-2">
            <Controller
              control={form.control}
              name="enabled"
              render={({ field }) => (
                <Switch
                  id="lead-routing-enabled"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
            <FieldLabel htmlFor="lead-routing-enabled">{t("Round robin")}</FieldLabel>
          </Field>
          <Field className="w-fit" data-invalid={!!hoursError}>
            <FieldLabel htmlFor="lead-response-hours">
              {t("First response target (hours)")}
            </FieldLabel>
            <Input
              id="lead-response-hours"
              type="number"
              min={1}
              max={168}
              step={1}
              aria-invalid={!!hoursError}
              {...form.register("response_hours", { valueAsNumber: true })}
            />
            <FieldError errors={[hoursError]} />
          </Field>
          <Button type="submit" disabled={pending}>
            {pending ? <Spinner /> : null} {t("Save")}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
