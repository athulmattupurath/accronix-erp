export interface CompanyDetailsPayload {
  name: string;
  baseCurrency: string;
  timezone: string;
  logoDataUrl?: string | null;
}

export interface CompanyDetailsResponse {
  id: string;
  name: string;
  slug: string;
  baseCurrency: string;
  timezone: string;
  logoDataUrl: string | null;
}

export interface CompanyBrandingResponse {
  name: string;
  logoDataUrl: string | null;
}
