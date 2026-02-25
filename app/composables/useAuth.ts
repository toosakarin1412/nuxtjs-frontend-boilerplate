/**
 * Custom composable to manage global authentication state using a JWT.
 * * NOTE: In a real-world application, the JWT should be stored in an
 * HttpOnly Cookie for security (to prevent XSS attacks) and
 * accessed via a server/API call on initial load (plugin/middleware).
 * For this client-side demonstration, we simulate token storage.
 */
export const useAuth = () => {
  const cookieToken = useCookie<string | null>('access_token')
  const token = useState<string | null>('access_token', () => cookieToken.value)

  const cookieRefreshToken = useCookie<string | null>('refresh_token')
  const refreshTokenState = useState<string | null>('refresh_token', () => cookieRefreshToken.value)
  
  const cookieAvatar = useCookie<string | null>('user_avatar')
  const avatar = useState<string | null>('user_avatar', () => cookieAvatar.value)

  const router = useRouter()
  const config = useRuntimeConfig()

  watch(token, (newValue) => {
    cookieToken.value = newValue
  })

  watch(refreshTokenState, (newValue) => {
    cookieRefreshToken.value = newValue
  })

  watch(avatar, (newValue) => {
    cookieAvatar.value = newValue
  })

  // Derived state: Logged in status is true if a token exists
  const isLoggedIn = computed(() => !!token.value && !isTokenExpired())

  const api = useApi()

  const login = async (email: string, password: string) => {
    const { data, message } = await api.post<{
      user_id: string
      access_token: string
      refresh_token: string
    }>('/auth/login', { email, password })

    if (data) {
      setLoggedIn(data.access_token, data.refresh_token)
      // Fetch avatar URL from the dedicated endpoint after verifying login credentials
      // We pass the token manually because it might not be fully applied in the global state immediately
      await fetchAndUpdateUserAvatar(data.user_id, data.access_token)
    } else {
      throw new Error(message || 'Login failed')
    }
  }

  const fetchAndUpdateUserAvatar = async (userIdStr?: string, customToken?: string) => {
    // If no explicit ID is passed (e.g. from elsewhere in the app), fallback to current user
    const targetUserId = userIdStr || getUserID()
    if (!targetUserId) return

    try {
      const headers = customToken ? { Authorization: `Bearer ${customToken}` } : undefined
      const avatarRes = await api.get<{ avatar: string | null }>(`/users/${targetUserId}/avatar`, { headers })
      avatar.value = avatarRes.data?.avatar || null
    } catch (e) {
      console.error('Failed to update avatar', e)
    }
  }

  const setLoggedIn = (jwt: string, refreshJwt?: string) => {
    // 1. Store the token
    token.value = jwt
    if (refreshJwt) {
      refreshTokenState.value = refreshJwt
    }
  }

  const setLoggedOut = () => {
    // 1. Clear the tokens
    token.value = null
    refreshTokenState.value = null

    // 2. Clear user data
    avatar.value = null

    router.push('/login')
  }

  // Provide a single cached payload decoded from the token.
  // This avoids decoding the JWT multiple times, significantly improving performance.
  const tokenPayload = computed(() => {
    if (!token.value) return null
    try {
      // Decode the JWT Payload
      return JSON.parse(atob(token.value.split('.')[1] || ''))
    } catch (error) {
      console.error('Error to decode token', error)
      return null
    }
  })

  // Cache permissions in a Set for O(1) fast lookup.
  // Kept internal in the closure, so it cannot be tampered with globally via the app state or Vue DevTools.
  const userPermissions = computed(() => {
    const payload = tokenPayload.value
    if (payload && Array.isArray(payload.permissions)) {
      return new Set<string>(payload.permissions)
    }
    return new Set<string>()
  })

  const isTokenExpired = () => {
    if (!tokenPayload.value) return true
    return tokenPayload.value.exp < Date.now() / 1000
  }

  const getUserID = (): string | null => {
    return tokenPayload.value?.user_id || null
  }

  const getUserRole = (): string | null => {
    return tokenPayload.value?.role || null
  }

  const getUserName = (): string | null => {
    // TODO: Should be username
    return tokenPayload.value?.email || null
  }

  const getUserAvatar = (): string | null => {
    return config.public.apiBaseUrl+'/'+avatar.value || null
  }

  const hasPermission = (permission: string): boolean => {
    return userPermissions.value.has(permission)
  }

  const refreshToken = async (): Promise<boolean> => {
    if (!refreshTokenState.value) return false

    try {
      const { data } = await api.post<{
        access_token: string
        refresh_token: string
      }>('/auth/refresh', { refresh: refreshTokenState.value })

      if (data) {
        setLoggedIn(data.access_token, data.refresh_token)
        return true
      }
      return false
    } catch (e) {
      console.error('Refresh token failed:', e)
      setLoggedOut()
      return false
    }
  }

  return {
    isLoggedIn, // Derived computed property
    token, // The raw JWT
    login,
    setLoggedOut,
    getUserRole,
    getUserName,
    getUserAvatar,
    getUserID,
    hasPermission,
    fetchAndUpdateUserAvatar,
    refreshToken
  }
}
