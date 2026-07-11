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

export interface DayBookEntryResponse {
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
