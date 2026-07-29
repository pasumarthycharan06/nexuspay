export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  monthly: number;
  yearly: number;
  highlighted?: boolean;
  features: string[];
}

export interface Testimonial {
  quote: string;
  name: string;
  site: string;
}

export interface Employee {
  name: string;
  role: string;
  insurance: string;
  amount: string;
  avatarColor?: string;
}

export type AuthMode = 'signin' | 'signup' | 'demo' | null;
