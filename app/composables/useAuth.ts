/**
 * Custom composable to manage global authentication state using a JWT.
 * * NOTE: In a real-world application, the JWT should be stored in an
 * HttpOnly Cookie for security (to prevent XSS attacks) and
 * accessed via a server/API call on initial load (plugin/middleware).
 * For this client-side demonstration, we simulate token storage.
 */
export const useAuth = () => {
  const config = useRuntimeConfig();

  const cookieToken = useCookie<string | null>("access_token");
  const token = useState<string | null>("access_token", () => cookieToken.value);
  const user = useState<{ user_id: string } | null>("user", () => null);
  const router = useRouter();

  watch(token, (newValue) => {
    cookieToken.value = newValue;
  });

  // Derived state: Logged in status is true if a token exists
  const isLoggedIn = computed(() => !!token.value && !isTokenExpired());

  const api = useApi();

  const login = async (email: string, password: string) => {
    const { data, message } = await api.post<{
      user_id: string;
      access_token: string;
      refresh_token: string;
    }>('/auth/login', { email, password });

    if (data) {
      setLoggedIn(data.access_token, data.user_id);
    } else {
      throw new Error(message || "Login failed");
    }
  };

  const setLoggedIn = (jwt: string, user_id: string) => {
    // 1. Store the token
    token.value = jwt;

    // 2. Set user details
    user.value = { user_id: user_id };
  };

  const setLoggedOut = () => {
    // 1. Clear the token
    token.value = null;

    // 2. Clear user data
    user.value = null;

    router.push("/login");
  };

  const isTokenExpired = () => {
    if (!token.value) return true;
    try {
      // Decode the JWT and check the expiration
      const payload = JSON.parse(atob(token.value.split(".")[1] || ""));
      return payload.exp < Date.now() / 1000;
    } catch (error) {
      console.log("Error to decode token");
      return true;
    }
  };

  const getUserID = (): string | null => {
    if (!token.value) return null;
    try {
      // Decode the JWT and extract the role from sub
      const payload = JSON.parse(atob(token.value.split(".")[1] || ""));
      return payload.user_id || null;
    } catch (error) {
      console.log("Error to decode token");

      return null;
    }
  };

  const getUserRole = (): string | null => {
    if (!token.value) return null;
    try {
      // Decode the JWT and extract the role from sub
      const payload = JSON.parse(atob(token.value.split(".")[1] || ""));
      return payload.sub?.role || null;
    } catch (error) {
      console.log("Error to decode token");
      return null;
    }
  };

  const getUserName = (): string | null => {
    if (!token.value) return null;
    try {
      // Decode the JWT and extract the role from sub
      const payload = JSON.parse(atob(token.value.split(".")[1] || ""));
      return payload.sub?.name || null;
    } catch (error) {
      console.log("Error to decode token");
      return null;
    }
  };

  return {
    isLoggedIn, // Derived computed property
    token, // The raw JWT
    login,
    setLoggedOut,
    getUserRole,
    getUserName,
    getUserID,
  };
};
