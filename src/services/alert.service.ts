import api from "./api";
import { Alert as UI_Alert } from "@/lib/alerts-data";

export type Alert = UI_Alert;

export interface AlertStats {
    critical: number;
    warning: number;
    total: number;
    resolved: number;
}

export class AlertService {
    static async getAlerts(): Promise<Alert[]> {
        const res = await api.get("/ai/alerts");
        return res.data;
    }

    static async getAlertById(id: string): Promise<Alert> {
        const res = await api.get(`/ai/alerts/${id}`);
        return res.data;
    }

    static async updateAlertStatus(id: string, action: "open" | "acknowledged" | "dismissed"): Promise<Alert> {
        // According to user: /api/v1/ai/alerts/{alert_id}?action={dismissed} method put
        const res = await api.put(`/ai/alerts/${id}?action=${action}`);
        return res.data;
    }
}
