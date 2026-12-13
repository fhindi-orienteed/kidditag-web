export * from './account'

export interface Tag {
  id: string;
  type: string;
  color: string;
  status: 'Active' | 'Inactive' | 'Pending';
  scans: number;
  lastScan: string;
  location: string;
  latitude?: number | null;
  longitude?: number | null;
  technologies?: string[];
}

export interface ApiTagScanSummary {
  id: number;
  latitude: number;
  longitude: number;
  locationName?: string | null;
  accuracy?: number | null;
  createdAt: string;
}

export interface ApiTag {
  id: number;
  tagCode: string;
  isActive: boolean;
  technologies?: string | null;
  childId: number | null;
  child: {
    id: number;
    name: string;
    medicalInfo: string | null;
    allergies: string | null;
  } | null;
  scansCount?: number;
  lastScan?: ApiTagScanSummary | null;
  scans?: ApiTagScanSummary[];
  _count?: { scans: number };
  createdAt: string;
  updatedAt: string;
}

export interface EmergencyContact {
  name: string;
  phone: string;
  priority: string;
  status: 'Verified' | 'Pending' | 'Active';
}

export interface ScanHistoryRecord {
  id: number;
  location: string;
  time: string;
  scanner: string;
  action: string;
  resolved: boolean;
  coords: string;
}

export interface ChildProfile {
  name: string;
  age: number;
  gender: string;
  bloodType: string;
  avatar: string;
  tags: Tag[];
  contacts: EmergencyContact[];
  scanHistory: ScanHistoryRecord[];
}

export interface User {
  id?: number | string;
  userName: string;
  email?: string | null;
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  role?: string;
  phoneNumber?: string | null;
  mobileNumber?: string | null;
  street?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  isTwoFactorEnabled?: boolean;
  accountId?: number;
  account_id?: number;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
}
