// Type definitions for the AI Readiness Assessment application

export interface UserDetails {
  name: string;
  emailId: string;
  designation: string;
  organizationName: string;
  department: string;
  industryDomain: string;
  country: string;
}

export interface DimensionData {
  level: string | null;
  sentence: string | null;
  comments: string | null;
  band?: string | null;
  goal?: string | null;
  initiatives?: string[] | null;
  teams?: string | null;
}

export interface ReadinessState {
  [key: string]: DimensionData;
}

export interface DimensionReportData extends DimensionData {
  band: string;
  goal: string;
  initiatives: { title: string; description: string }[];
  teams: string;
  dimension_name: string;
}

export interface FullReportData {
  customer_name: string;
  domain: string;
  scope: string;
  dimensions: DimensionReportData[];
}
