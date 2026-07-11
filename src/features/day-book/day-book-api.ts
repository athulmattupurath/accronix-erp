import { apiRequest } from '../../lib/api';

export interface DayBookEntry {
  id: string;
  entryDate: string;
  referenceNo: string | null;
  voucherType: 'Receipt' | 'Payment' | 'Contra' | 'Journal';
  accountHead: string;
  paymentMode: 'Cash' | 'Bank' | 'Cheque' | 'UPI';
  amount: string;
  description: string;
  notes: string | null;
  createdAt: string;
  createdBy: {
    id: string;
    fullName: string;
  };
}

export interface DayBookEntryPayload {
  entryDate: string;
  referenceNo?: string;
  voucherType: 'Receipt' | 'Payment' | 'Contra' | 'Journal';
  accountHead: string;
  paymentMode: 'Cash' | 'Bank' | 'Cheque' | 'UPI';
  amount: string;
  description: string;
  notes?: string;
}

interface ApiResponse<T> {
  ok: boolean;
  data: T;
  error?: string;
}

export async function listDayBookEntries() {
  return apiRequest<ApiResponse<DayBookEntry[]>>('/api/day-book', { method: 'GET' });
}

export async function createDayBookEntry(payload: DayBookEntryPayload) {
  return apiRequest<ApiResponse<DayBookEntry>>('/api/day-book', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function replaceDayBookEntries(entryDate: string, payload: DayBookEntryPayload[]) {
  return apiRequest<ApiResponse<DayBookEntry[]>>(`/api/day-book/${encodeURIComponent(entryDate)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function deleteDayBookEntries(entryDate: string) {
  return apiRequest<ApiResponse<null>>(`/api/day-book/${encodeURIComponent(entryDate)}`, {
    method: 'DELETE',
  });
}
