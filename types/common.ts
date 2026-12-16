export type ClassValue = string | number | boolean | undefined | null | ClassValue[]
export interface IColumn<T = Record<string, unknown>> {
  key: string
  label: string
  align?: 'left' | 'center' | 'right'
  sortable?: boolean
  render?: (value: unknown, row: T) => React.ReactNode
}

export type TApiSort<T extends string> = {
  field: T
  direction: 'asc' | 'desc'
}

export type TApiFilterOp = 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'nlike' | 'in' | 'notin'

export type TApiFilters = {
  field: string
  op: TApiFilterOp
  value: unknown
}

export type TApiPagination = {
  page: number
  limit: number
}

export type TApiSortable<T extends string> = {
  sortBy?: T
  sortOrder?: 'asc' | 'desc'
}

export type TApiSortRequest<T extends string> = {
  sort?: TApiSortable<T>[]
}
