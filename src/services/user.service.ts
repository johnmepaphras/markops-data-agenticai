import api from "./api";
import { tokenStorage } from "./token";


export interface MeResponse {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  is_superuser: boolean;
  client_id: string;
  client?: {
    name: string;
    slug: string;
  };
  roles: {
    name: string;
  }[];
}


export const UserService = {
  getMe: async (): Promise<MeResponse> => {
    const res = await api.get("/auth/me");
    return res.data;
  },

  updateMe: async (payload: {
    email?: string;
    full_name?: string;
    password?: string;
    is_active?: boolean;
    client_id?: string;
  }) => {
    const res = await api.put("/auth/me", payload);
    return res.data;
  },

uploadProfileImage: async (userId: string, file: File) => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await api.post(
      `/auth/users/${userId}/profile-image`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    return res.data;
  },

  getProfileImage: async (userId: string) => {
    const res = await api.get(`/auth/users/${userId}/profile`);
    return res.data;
  },

  logout: () => {
    tokenStorage.clear();
  },
};
