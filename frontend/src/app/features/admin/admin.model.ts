import { Proposal } from '../proposals/proposal.model';

export type UserRole = 'client' | 'freelancer' | 'admin' | 'user';
export type UserStatus = 'active' | 'suspended';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status?: UserStatus;
  skills?: string[];
  portfolio?: string;
  createdAt: string;
}

export interface AdminJob {
  id: number;
  title: string;
  budget: number | string;
  postedBy: number;
  ownerName: string | null;
  bidsCount: number | string;
  skills: string[];
  deadline: string | null;
  createdAt: string;
}

export interface AdminCategory {
  id: number;
  name: string;
  description: string;
  icon: string;
  status: 'active' | 'disabled';
  createdAt?: string;
}

export interface MonthStat {
  label: string;
  proposals: number;
  jobs: number;
}

export interface AdminStats {
  users: number;
  admins: number;
  clients?: number;
  freelancers?: number;
  jobs: number;
  proposals: number;
  categories?: number;
  totalBudget: number;
  completedValue: number;
  escrowBalance?: number;
  byStatus: Record<string, number>;
  byMonth: MonthStat[];
  recentProposals: Proposal[];
  topJobs: AdminJob[];
}

export interface SystemHealth {
  server: string;
  uptimeHours: number;
  memoryRssMb: number;
  heapUsedMb: number;
  nodeVersion: string;
  database: string;
  responseTimeMs: number;
}

export interface EscrowAudit {
  totalHeldInEscrow: string;
  completedPayouts: string;
  pendingPayouts: string;
  disputeRate: string;
  escrowGuaranteeStatus: string;
}

export interface SecurityAlert {
  id: number;
  level: 'INFO' | 'SECURITY' | 'AUDIT' | 'WARNING';
  message: string;
  timestamp: string | Date;
}

export interface AuditLog {
  id: number;
  action: string;
  target: string;
  status: string;
  date: string | Date;
}

export interface AdminReport {
  systemHealth: SystemHealth;
  escrowAudit: EscrowAudit;
  securityAlerts: SecurityAlert[];
  recentAudits: AuditLog[];
}
