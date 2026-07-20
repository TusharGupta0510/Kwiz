export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string | null
}

export interface PagedResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

export interface ProblemDetail {
  type: string
  title: string
  status: number
  detail: string
  fieldErrors?: Record<string, string>
}
