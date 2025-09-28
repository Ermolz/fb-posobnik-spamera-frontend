import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
import type {
    EmailAddress,
    CreateEmailAddressRequest,
    UpdateEmailAddressRequest,
    MessageTemplate,
    CreateMessageTemplateRequest,
    UpdateMessageTemplateRequest,
    MailingLog,
    CreateMailingRequest,
    MailingStats,
    HealthCheck,
    EmailAddressFilters,
    TemplateFilters
} from '../types';


class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api.interceptors.request.use(
      (config) => {
        console.log(`Making ${config.method?.toUpperCase()} request to ${config.baseURL}${config.url}`);
        console.log('Full request config:', {
          baseURL: config.baseURL,
          url: config.url,
          method: config.method,
          data: config.data,
          params: config.params
        });
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    this.api.interceptors.response.use(
      (response) => {
        return response;
      },
      (error) => {
        if (error.code === 'ECONNABORTED') {
          console.error('API Timeout Error:', error.message);
          console.error('Request URL:', error.config?.url);
          console.error('Request method:', error.config?.method);
        } else if (error.response) {
          console.error('API Error Response:', {
            status: error.response.status,
            statusText: error.response.statusText,
            data: error.response.data,
            url: error.config?.url
          });
        } else if (error.request) {
          console.error('API Network Error:', {
            message: error.message,
            url: error.config?.url,
            method: error.config?.method
          });
        } else {
          console.error('API Error:', error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  private async retryRequest<T>(requestFn: () => Promise<T>, maxRetries: number = 3): Promise<T> {
    let lastError: any;
    
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;
        console.log(`Request attempt ${i + 1} failed, retrying...`);
        
        if (i < maxRetries - 1) {
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, i) * 1000));
        }
      }
    }
    
    throw lastError;
  }

  async getHealthCheck(): Promise<HealthCheck> {
    return this.retryRequest(async () => {
      const response: AxiosResponse<HealthCheck> = await this.api.get('/health');
      return response.data;
    });
  }

  async getEmailAddresses(filters?: EmailAddressFilters): Promise<EmailAddress[]> {
    return this.retryRequest(async () => {
      const params: any = {};
      if (filters) {
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            params[key] = value;
          }
        });
      }
      
      const response: AxiosResponse<{success: boolean, data: EmailAddress[], message: string}> = await this.api.get('/email-addresses', {
        params
      });
      return response.data.data;
    });
  }

  async getEmailAddress(id: number): Promise<EmailAddress> {
    const response: AxiosResponse<{success: boolean, data: EmailAddress, message: string}> = await this.api.get(`/email-addresses/${id}`);
    return response.data.data;
  }

  async createEmailAddress(data: CreateEmailAddressRequest): Promise<EmailAddress> {
    const response: AxiosResponse<{success: boolean, data: EmailAddress, message: string}> = await this.api.post('/email-addresses', data);
    return response.data.data;
  }

  async updateEmailAddress(id: number, data: UpdateEmailAddressRequest): Promise<EmailAddress> {
    const response: AxiosResponse<{success: boolean, data: EmailAddress, message: string}> = await this.api.put(`/email-addresses/${id}`, data);
    return response.data.data;
  }

  async deleteEmailAddress(id: number): Promise<void> {
    await this.api.delete(`/email-addresses/${id}`);
  }

  async searchEmailAddresses(query: string): Promise<EmailAddress[]> {
    const response: AxiosResponse<EmailAddress[]> = await this.api.get('/email-addresses/search', {
      params: { last_name: query }
    });
    return response.data;
  }

  async getMessageTemplates(filters?: TemplateFilters): Promise<MessageTemplate[]> {
    const response: AxiosResponse<{success: boolean, data: MessageTemplate[], message: string}> = await this.api.get('/message-templates', {
      params: filters
    });
    return response.data.data;
  }

  async getMessageTemplate(id: number): Promise<MessageTemplate> {
    const response: AxiosResponse<{success: boolean, data: MessageTemplate, message: string}> = await this.api.get(`/message-templates/${id}`);
    return response.data.data;
  }

  async createMessageTemplate(data: CreateMessageTemplateRequest): Promise<MessageTemplate> {
    const response: AxiosResponse<{success: boolean, data: MessageTemplate, message: string}> = await this.api.post('/message-templates', data);
    return response.data.data;
  }

  async updateMessageTemplate(id: number, data: UpdateMessageTemplateRequest): Promise<MessageTemplate> {
    const response: AxiosResponse<{success: boolean, data: MessageTemplate, message: string}> = await this.api.put(`/message-templates/${id}`, data);
    return response.data.data;
  }

  async deleteMessageTemplate(id: number): Promise<void> {
    await this.api.delete(`/message-templates/${id}`);
  }

  async searchTemplates(query: string): Promise<MessageTemplate[]> {
    const response: AxiosResponse<MessageTemplate[]> = await this.api.get('/message-templates/search', {
      params: { name: query }
    });
    return response.data;
  }

  async getTemplateWithPlaceholders(id: number, placeholders: Record<string, string>): Promise<{ subject: string; content: string }> {
    const response: AxiosResponse<{success: boolean, data: { template: any, personalized: { subject: string; content: string } }, message: string}> = await this.api.post(
      `/message-templates/${id}/placeholders`,
      placeholders
    );
    return response.data.data.personalized;
  }

  async getMailingAddresses(): Promise<EmailAddress[]> {
    return this.retryRequest(async () => {
      const response: AxiosResponse<{success: boolean, data: EmailAddress[], message: string}> = await this.api.get('/mailing/addresses');
      return response.data.data;
    });
  }

  async getMailingTemplates(): Promise<MessageTemplate[]> {
    return this.retryRequest(async () => {
      const response: AxiosResponse<{success: boolean, data: MessageTemplate[], message: string}> = await this.api.get('/mailing/templates');
      return response.data.data;
    });
  }

  async sendMailing(data: CreateMailingRequest): Promise<{ total_addresses: number; sent: number; failed: number; results: any[] }> {
    return this.retryRequest(async () => {
      const response: AxiosResponse<{success: boolean, data: { total_addresses: number; sent: number; failed: number; results: any[] }, message: string}> = await this.api.post('/mailing/send', data);
      return response.data.data;
    });
  }

  async getMailingLogs(): Promise<{ count: number; rows: MailingLog[] }> {
    return this.retryRequest(async () => {
      const response: AxiosResponse<{success: boolean, data: { count: number; rows: MailingLog[] }, message: string}> = await this.api.get('/mailing/logs', {
        params: { limit: 10000 }
      });
      return response.data.data;
    });
  }

  async getMailingLogsByStatus(status: 'sent' | 'failed' | 'pending'): Promise<MailingLog[]> {
    return this.retryRequest(async () => {
      const response: AxiosResponse<{success: boolean, data: MailingLog[], message: string}> = await this.api.get(`/mailing/logs/${status}`);
      return response.data.data;
    });
  }

  async getMailingStats(): Promise<MailingStats> {
    const response: AxiosResponse<{success: boolean, data: { count: number; rows: MailingLog[] }, message: string}> = await this.api.get('/mailing/logs', {
      params: { limit: 10000 }
    });
    
    const logs = response.data.data.rows;
    
    const totalSent = logs.filter(log => log.status === 'sent').length;
    const totalFailed = logs.filter(log => log.status === 'failed').length;
    const totalPending = logs.filter(log => log.status === 'pending').length;
    const totalEmails = totalSent + totalFailed + totalPending;
    const successRate = totalEmails > 0 ? totalSent / totalEmails : 0;
    
    return {
      totalSent,
      totalFailed,
      totalPending,
      successRate
    };
  }

  async clearOldLogs(daysOld: number = 30): Promise<void> {
    return this.retryRequest(async () => {
      await this.api.delete('/mailing/logs/cleanup', {
        params: { daysOld }
      });
    });
  }
}

export const apiService = new ApiService();
export default apiService;
