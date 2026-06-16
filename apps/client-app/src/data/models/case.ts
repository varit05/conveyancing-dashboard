// ============================================================================
// Case Domain Types
// ============================================================================

export interface CaseRecord {
  id: string;
  reference: string;
  type: 'purchase' | 'sale' | 'remortgage' | 'transfer';
  status: 'in_progress' | 'completed' | 'on_hold' | 'cancelled';
  created_at: string;
  target_completion_date: string;
  estimated_exchange_date: string;
  current_stage: string;
  priority: 'urgent' | 'high' | 'normal' | 'low';
}

export interface Property {
  address: {
    line_1: string;
    line_2: string;
    city: string;
    county: string;
    postcode: string;
  };
  type: string;
  tenure: string;
  bedrooms: number;
  price: number;
  epc_rating: string;
  council_tax_band: string;
  title_number: string;
}

export interface Buyer {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: string;
}

export interface Seller {
  id: string;
  name: string;
  solicitor: {
    firm: string;
    contact: string;
    email: string;
    phone: string;
    reference: string;
  };
}

export interface Conveyancer {
  id: string;
  firm: string;
  handler: string;
  email: string;
  phone: string;
  reference: string;
}

export interface MortgageLender {
  id: string;
  name: string;
  account_reference: string;
  offer_amount: number;
  offer_expiry: string;
}

export interface EstateAgent {
  id: string;
  firm: string;
  contact: string;
  phone: string;
  email: string;
}

export interface Parties {
  buyer: Buyer;
  seller: Seller;
  buyer_conveyancer: Conveyancer;
  mortgage_lender: MortgageLender;
  estate_agent: EstateAgent;
}

export interface Financials {
  purchase_price: number;
  mortgage_amount: number;
  deposit: number;
  stamp_duty: number;
  legal_fees_estimate: number;
  search_fees_estimate: number;
  land_registry_fee: number;
  total_estimated_cost: number;
}

export interface CaseData {
  case: CaseRecord;
  property: Property;
  parties: Parties;
  financials: Financials;
}

export interface CaseSummary {
  id: string;
  reference: string;
  type: string;
  status: string;
  propertyAddress: string;
  price: number;
  createdDate: string;
  targetCompletionDate: string;
  currentStage: string;
  overallProgress: number;
  tasksCompleted: number;
  tasksTotal: number;
}