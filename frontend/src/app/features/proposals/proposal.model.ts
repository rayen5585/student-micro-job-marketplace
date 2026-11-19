export type ProposalStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Completed';

export interface Proposal {
  id: number;
  jobId: number;
  freelancerId: number;
  job?: { id: number; title: string; budget?: number | string };
  freelancer?: { id: number; name: string; email: string };
  coverLetter: string;
  price: number | string; // MySQL DECIMAL yarja3 string
  deliveryDays: number;
  status: ProposalStatus;
  createdAt: string;
}

export interface CreateProposalDto {
  jobId: number;
  coverLetter: string;
  price: number;
  deliveryDays: number;
}

export interface AppNotification {
  id: number;
  userId: number;
  message: string;
  link?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: number;
  proposalId: number;
  senderId: number;
  body: string;
  sender?: { id: number; name: string };
  createdAt: string;
}

export interface ChatInfo {
  proposal: {
    id: number;
    status: ProposalStatus;
    jobTitle: string;
    freelancer: { id: number; name: string };
    owner: { id: number; name: string };
  };
  messages: ChatMessage[];
}

export interface ProposalRating {
  id: number;
  proposalId: number;
  clientId: number;
  freelancerId: number;
  stars: number;
  comment?: string | null;
  createdAt?: string;
}
