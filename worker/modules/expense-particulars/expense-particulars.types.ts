export interface ExpenseParticularResponse {
  id: string;
  name: string;
  createdAt: string;
}

export interface CreateExpenseParticularPayload {
  name: string;
}

export interface UpdateExpenseParticularPayload {
  name?: string;
}
