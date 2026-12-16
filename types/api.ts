export interface ApiError {
  code: string
  message: string
  details?: { field: string; issue: string }[] | null
  trace_id?: string | null
  timestamp?: string | null
  retry_after_seconds?: number | null
}

export interface MessageResponse {
  message: string
}
