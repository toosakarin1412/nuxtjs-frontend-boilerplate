

export interface AuditLog {
  id: string
  userEmail: string | null
  action: string
  description?: string
  entity: string
  metadata: Record<string, any>
  ip_address: string
  user_agent: string
  createdAt: string
}

export interface GetAuditQuery {
  page?: number
  limit?: number
  search?: string
  action?: string
  entity?: string
  userEmail?: string
}

export const useAuditApi = () => {
  const api = useApi()

  const fetchAuditLogs = async (query: GetAuditQuery = {}) => {
    const params = new URLSearchParams()
    if (query.page) params.append('page', query.page.toString())
    if (query.limit) params.append('limit', query.limit.toString())
    if (query.search) params.append('search', query.search)
    if (query.action) params.append('action', query.action)
    if (query.entity) params.append('entity', query.entity)
    if (query.userEmail) params.append('userEmail', query.userEmail)

    const queryString = params.toString()
    const endpoint = queryString ? `/audit?${queryString}` : '/audit'
    
    return await api.get<any>(endpoint)
  }

  return {
    fetchAuditLogs
  }
}
