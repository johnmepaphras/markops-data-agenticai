// services/client.service.ts
import api from "./api";

export interface ClientPayload {
  name: string;
  slug: string;
  is_active: boolean;
}

export interface ClientResponse {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
}

export const ClientService = {
  createClient: async (payload: ClientPayload): Promise<ClientResponse> => {
    const res = await api.post("/auth/clients", payload);
    return res.data;
  },
};
