export interface IncomeResponse {
  id: string;
  date: string;
  particularId: string;
  particular: string;
  amount: string;
  notes: string | null;
  createdAt: string;
}

export interface CreateIncomePayload {
  date: string;
  particularId: string;
  amount: string;
  notes?: string;
}

export interface UpdateIncomePayload {
  date?: string;
  particularId?: string;
  amount?: string;
  notes?: string;
}
