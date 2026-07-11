export interface LoginRequestBody {
  email: string;
  password: string;
  companySlug?: string;
}

export interface AuthUserResponse {
  user: {
    id: string;
    fullName: string;
    email: string;
  };
  company: {
    id: string;
    name: string;
    slug: string;
  } | null;
  membership: {
    role: string;
    isPrimary: boolean;
  } | null;
}
