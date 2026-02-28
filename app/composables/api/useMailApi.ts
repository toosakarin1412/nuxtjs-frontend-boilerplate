import type { MailStatus, PaginatedResponse, MailQueueStatus } from '~/types'

export interface GetMailQueryDto {
  page?: number
  limit?: number
  search?: string
  status?: MailQueueStatus
}

export const useMailApi = () => {
  const api = useApi()

  const fetchMailStatuses = async (query: GetMailQueryDto = {}) => {
    // Build query string
    const params = new URLSearchParams()
    if (query.page) params.append('page', query.page.toString())
    if (query.limit) params.append('limit', query.limit.toString())
    if (query.search) params.append('search', query.search)
    if (query.status) params.append('status', query.status)

    const queryString = params.toString()
    const endpoint = queryString ? `/mail/status?${queryString}` : '/mail/status'
    
    return await api.get<PaginatedResponse<MailStatus>>(endpoint)
  }

  return {
    fetchMailStatuses
  }
}
