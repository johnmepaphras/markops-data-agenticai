import api from "./api";
import { Permission } from "./permission.service";

export interface Role {
    id: string;
    name: string;
    description: string;
    created_at: string;
    permissions: Permission[];
}

export interface CreateRolePayload {
    name: string;
    description: string;
    permission_ids: string[];
}

export const RoleService = {
    getRoles: async (): Promise<Role[]> => {
        const res = await api.get("/auth/roles");
        return res.data;
    },

    getRole: async (id: string): Promise<Role> => {
        const res = await api.get(`/auth/roles/${id}`);
        return res.data;
    },

    createRole: async (payload: CreateRolePayload): Promise<Role> => {
        const res = await api.post("/auth/roles", payload);
        return res.data;
    },

    updateRole: async (id: string, payload: CreateRolePayload): Promise<Role> => {
        const res = await api.put(`/auth/roles/${id}`, payload);
        return res.data;
    },

    deleteRole: async (id: string): Promise<void> => {
        await api.delete(`/auth/roles/${id}`);
    },

    assignRolesToUser: async (userId: string, roleIds: string[]): Promise<void> => {
        await api.post(`/auth/users/${userId}/roles`, { role_ids: roleIds });
    },
};
