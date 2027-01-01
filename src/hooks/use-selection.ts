import { useState } from "react"

/** Ticked rows of a table. Ids that left the list (deleted, filtered out) drop off. */
export function useSelection(ids: string[]) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set())
  const selected = ids.filter((id) => picked.has(id))
  return {
    selected,
    has: (id: string) => picked.has(id),
    toggle(id: string) {
      const next = new Set(picked)
      if (!next.delete(id)) next.add(id)
      setPicked(next)
    },
    toggleAll: () => setPicked(new Set(selected.length === ids.length ? [] : ids)),
    clear: () => setPicked(new Set()),
    all: selected.length === ids.length && ids.length > 0 ? true : selected.length > 0,
  }
}
