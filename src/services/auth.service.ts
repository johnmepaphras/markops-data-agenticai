import api from "../services/api";
import { tokenStorage } from "../services/token";

export const AuthService = {
register: (payload: {
  name: string;
  slug: string;
  is_active: boolean;
  email: string;
  full_name: string;
  password: string;
}) => api.post("/auth/register", payload),


login: async (payload: { email: string; password: string }) => {
  const res = await api.post("/auth/login", payload);

  const { access_token, refresh_token } = res.data;

  console.log("TOKENS:", access_token, refresh_token);

  tokenStorage.setTokens(access_token, refresh_token);

  return res.data;
},



  logout: () => {
    tokenStorage.clear();
  },
};
