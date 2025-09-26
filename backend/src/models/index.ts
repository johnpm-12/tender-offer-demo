export interface User {
  id: number;
  email: string;
  password_hash: string;
  role: 'admin' | 'seller' | 'buyer';
  first_name?: string;
  last_name?: string;
  company?: string;
  created_at: Date;
}

export interface Deal {
  id: number;
  name: string;
  description?: string;
  launch_date?: Date;
  close_date?: Date;
  pricing_mechanism: 'fixed' | 'nav_based' | 'discount';
  price_per_share?: number;
  token_supply_cap?: number;
  status: 'draft' | 'active' | 'closed' | 'settled';
  created_by: number;
  created_at: Date;
}

export interface Participant {
  id: number;
  deal_id: number;
  user_id: number;
  participant_type: 'seller' | 'buyer';
  shares_offered?: number;
  shares_requested?: number;
  shares_allocated?: number;
  kyc_status: 'pending' | 'approved' | 'rejected';
  document_status: 'pending' | 'signed' | 'rejected';
  payment_status: 'pending' | 'confirmed' | 'failed';
  created_at: Date;
}
