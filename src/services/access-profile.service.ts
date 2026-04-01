import api from "./api";

export interface AccessProfileCredentials {
    is_facebook_active?: boolean;
    is_facebook_verified?: boolean;
    is_google_active?: boolean;
    is_google_verified?: boolean;
    FACEBOOK_APP_ID?: string;
    FACEBOOK_APP_SECRET?: string;
    FACEBOOK_ACCESS_TOKEN?: string;
    GOOGLE_ADS_CLIENT_ID?: string;
    GOOGLE_ADS_CLIENT_SECRET?: string;
    GOOGLE_ADS_DEVELOPER_TOKEN?: string;
    GOOGLE_ADS_REFRESH_TOKEN?: string;
    GOOGLE_ADS_CUSTOMER_ID?: string;
    [key: string]: any;
}

export interface AccessProfile {
    id: string;
    name: string;
    access_config: Record<string, any>;
    credentials: AccessProfileCredentials;
}

export interface CreateAccessProfilePayload {
    name: string;
    access_config: Record<string, any>;
    credentials: AccessProfileCredentials;
}

export const AccessProfileService = {
    getProfiles: async (): Promise<AccessProfile[]> => {
        const res = await api.get("/auth/profiles");
        return res.data;
    },

    createProfile: async (payload: CreateAccessProfilePayload): Promise<AccessProfile> => {
        const res = await api.post("/auth/profile", payload);
        return res.data;
    },

    getProfile: async (id: string): Promise<AccessProfile> => {
        const res = await api.get(`/auth/profiles/${id}`);
        return res.data;
    },

    updateProfile: async (id: string, payload: CreateAccessProfilePayload): Promise<AccessProfile> => {
        const res = await api.put(`/auth/profiles/${id}`, payload);
        return res.data;
    },

    deleteProfile: async (id: string): Promise<void> => {
        await api.delete(`/auth/profiles/${id}`);
    },

    assignProfileToUser: async (userId: string, profileId: string) => {
        const res = await api.post(`/auth/users/${userId}/assign-profile/${profileId}`);
        return res.data;
    },

    getUserProfiles: async (userId: string): Promise<AccessProfile[]> => {
        const res = await api.get(`/auth/users/${userId}/profiles`);
        return res.data;
    },
};
