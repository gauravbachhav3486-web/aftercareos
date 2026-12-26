export type Role = "super_admin" | "org_owner" | "org_admin" | "service_manager" | "dealer" | "technician" | "customer" | "finance_manager" | "auditor";
export interface Me { id: number; email: string; first_name: string; last_name?: string; phone?: string; role: Role; organization: number | null; organization_name: string; }
