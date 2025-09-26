export interface User {
  id: number;
  email: string;
  role: "admin" | "seller" | "buyer";
  firstName?: string;
  lastName?: string;
  company?: string;
}

export interface Deal {
  id: number;
  name: string;
  description?: string;
  launch_date?: string;
  close_date?: string;
  pricing_mechanism: "fixed" | "nav_based" | "discount";
  price_per_share?: string;
  token_supply_cap?: number;
  status: "draft" | "active" | "closed" | "settled";
  created_by: number;
  created_at: string;
}

export interface Participant {
  id: number;
  deal_id: number;
  user_id: number;
  participant_type: "seller" | "buyer";
  shares_offered?: number;
  shares_requested?: number;
  shares_allocated?: number;
  kyc_status: "pending" | "approved" | "rejected";
  document_status: "pending" | "signed" | "rejected";
  payment_status: "pending" | "confirmed" | "failed";
  first_name?: string;
  last_name?: string;
  email?: string;
  deal_name?: string;
  deal_status?: string;
}
