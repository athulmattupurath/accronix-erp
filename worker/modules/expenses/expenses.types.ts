export interface ExpenseResponse {
  id: string;
  date: string;
  particularId: string;
  particular: string;
  amount: string;
  notes: string | null;
  createdAt: string;
}

export interface CreateExpensePayload {
  date: string;
  particularId: string;
  amount: string;
  notes?: string;
}

export interface UpdateExpensePayload {
  date?: string;
  particularId?: string;
  amount?: string;
  notes?: string;
}
