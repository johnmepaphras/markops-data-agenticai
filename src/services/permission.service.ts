import api from "./api";

export interface Permission {
    id: string;
    resource: string;
    action: string;
    description: string;
    created_at: string;
}

export interface CreatePermissionPayload {
    resource: string;
    action: string;
    description: string;
}

export const PermissionService = {
    getPermissions: async (): Promise<Permission[]> => {
        const res = await api.get("/auth/permissions");
        return res.data;
    },

    createPermission: async (payload: CreatePermissionPayload): Promise<Permission> => {
        const res = await api.post("/auth/permissions", payload);
        return res.data;
    },
};
