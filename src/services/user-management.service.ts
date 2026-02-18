import api from "./api";

export interface User {
    id: string;
    email: string;
    full_name?: string;
    is_active?: boolean;
    is_superuser?: boolean;
}

export const UserManagementService = {
    getAllUsers: async (): Promise<User[]> => {
        const res = await api.get("/auth/users");
        return res.data;
    },
};
