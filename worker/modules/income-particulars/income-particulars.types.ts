export interface IncomeParticularResponse {
  id: string;
  name: string;
  createdAt: string;
}

export interface CreateIncomeParticularPayload {
  name: string;
}

export interface UpdateIncomeParticularPayload {
  name?: string;
}
