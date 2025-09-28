export interface EmailAddress {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateEmailAddressRequest {
  email: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
}

export interface UpdateEmailAddressRequest {
  email?: string;
  first_name?: string;
  last_name?: string;
  middle_name?: string;
}

export interface MessageTemplate {
  id: number;
  name: string;
  subject: string;
  content: string;
  created_at: string;
  updated_at: string;
}

export interface CreateMessageTemplateRequest {
  name: string;
  subject: string;
  content: string;
}

export interface UpdateMessageTemplateRequest {
  name?: string;
  subject?: string;
  content?: string;
}

export interface MailingLog {
  id: number;
  email_address_id: number;
  template_id?: number;
  subject: string;
  content: string;
  status: 'sent' | 'failed' | 'pending';
  sent_at?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
  emailAddress: EmailAddress;
  template?: {
    id: number;
    name: string;
  };
}

export interface CreateMailingRequest {
  templateId?: number;
  selectedAddresses: number[];
  customSubject?: string;
  customContent?: string;
}

export interface MailingStats {
  totalSent: number;
  totalFailed: number;
  totalPending: number;
  successRate: number;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface HealthCheck {
  success: boolean;
  status: string;
  database: string;
  email: string;
  timestamp: string;
}

export interface EmailAddressFilters {
  search?: string;
  first_name?: string;
  last_name?: string;
  sortBy?: 'first_name' | 'last_name' | 'email' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
}

export interface TemplateFilters {
  search?: string;
  name?: string;
  sortBy?: 'name' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
  page?: number;
  limit?: number;
}

export interface MailingLogFilters {
  status?: 'sent' | 'failed' | 'pending';
  email_address_id?: number;
  template_id?: number;
  dateFrom?: string;
  dateTo?: string;
  limit?: number;
  offset?: number;
}
