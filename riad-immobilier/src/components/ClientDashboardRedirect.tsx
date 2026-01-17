import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

export function ClientDashboardRedirect() {
    const { client } = useAuth();

    if (!client) return <Navigate to="/client/login" replace />;

    if (client.client_type === 'proprietaire') {
        return <Navigate to="/client/owner/dashboard" replace />;
    } else {
        return <Navigate to="/client/tenant/dashboard" replace />;
    }
}
