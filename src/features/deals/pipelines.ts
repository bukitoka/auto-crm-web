import type { PipelineStage } from "./types"

/** Stage names repeat across pipelines, so say which one once there are several. */
export function withPipelineNames(stages: PipelineStage[]): PipelineStage[] {
  if (new Set(stages.map((stage) => stage.pipeline_id)).size < 2) return stages
  return stages.map((stage) => ({ ...stage, name: `${stage.pipeline_name} · ${stage.name}` }))
}
