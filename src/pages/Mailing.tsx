import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import type {CreateMailingRequest} from '../types';

import SuccessMessage from '../components/SuccessMessage';
import MailingForm from '../components/MailingForm';
import MailingLogs from '../components/MailingLogs';
import MailingStats from '../components/MailingStats';

const Mailing: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'send' | 'logs' | 'stats'>('send');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    status: undefined as 'sent' | 'failed' | 'pending' | undefined,
    email_address_id: undefined as number | undefined,
    template_id: undefined as number | undefined,
    dateFrom: '',
    dateTo: '',
    page: 1,
    limit: 20
  });

  const queryClient = useQueryClient();

  const { data: emailAddresses } = useQuery({
    queryKey: ['mailing-addresses'],
    queryFn: () => apiService.getMailingAddresses(),
  });

  const { data: templates } = useQuery({
    queryKey: ['mailing-templates'],
    queryFn: () => apiService.getMailingTemplates(),
  });

  const { data: allLogs, isLoading: loadingLogs, error: logsError } = useQuery({
    queryKey: ['mailing-logs'],
    queryFn: () => apiService.getMailingLogs(),
  });

  const filteredLogs = React.useMemo(() => {
    if (!allLogs?.rows) return { rows: [], count: 0 };
    
    let filtered = [...allLogs.rows];
    
    if (filters.status) {
      filtered = filtered.filter(log => log.status === filters.status);
    }
    if (filters.email_address_id) {
      filtered = filtered.filter(log => log.email_address_id === filters.email_address_id);
    }
    if (filters.template_id) {
      filtered = filtered.filter(log => log.template_id === filters.template_id);
    }
    if (filters.dateFrom) {
      filtered = filtered.filter(log => new Date(log.created_at) >= new Date(filters.dateFrom));
    }
    if (filters.dateTo) {
      filtered = filtered.filter(log => new Date(log.created_at) <= new Date(filters.dateTo));
    }
    
    const startIndex = (filters.page - 1) * filters.limit;
    const endIndex = startIndex + filters.limit;
    const paginatedLogs = filtered.slice(startIndex, endIndex);
    
    return {
      rows: paginatedLogs,
      count: filtered.length
    };
  }, [allLogs, filters]);

  const { data: stats, isLoading: loadingStats, error: statsError } = useQuery({
    queryKey: ['mailing-stats'],
    queryFn: () => apiService.getMailingStats(),
  });

  const createMailingMutation = useMutation<{ total_addresses: number; sent: number; failed: number; results: any[] }, unknown, CreateMailingRequest>({
    mutationFn: (data: CreateMailingRequest) => apiService.sendMailing(data),
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['mailing-logs'] });
      queryClient.invalidateQueries({ queryKey: ['mailing-stats'] });
      setSuccessMessage(`Mailing sent successfully! Sent: ${result.sent}, Failed: ${result.failed}`);
      setTimeout(() => setSuccessMessage(null), 5000);
    },
  });

  const clearLogsMutation = useMutation({
    mutationFn: (daysOld: number) => apiService.clearOldLogs(daysOld),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['mailing-logs'] });
      queryClient.invalidateQueries({ queryKey: ['mailing-stats'] });
      setSuccessMessage('Old logs cleared successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const handleSendMailing = (data: CreateMailingRequest) => {
    createMailingMutation.mutate(data);
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const handlePageChange = (page: number) => {
    setFilters(prev => ({ ...prev, page }));
  };

  const handleClearLogs = () => {
    if (window.confirm('Are you sure you want to clear logs older than 30 days?')) {
      clearLogsMutation.mutate(30);
    }
  };

  return (
    <div>
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="h2 mb-0">Mailing</h1>
          <p className="text-muted">Send emails and manage mailing logs</p>
        </div>
      </div>

      {successMessage && (
        <div className="row mb-4">
          <div className="col-12">
            <SuccessMessage 
              message={successMessage} 
              onClose={() => setSuccessMessage(null)} 
            />
          </div>
        </div>
      )}

      <div className="row mb-4">
        <div className="col-12">
          <ul className="nav nav-tabs">
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'send' ? 'active' : ''}`}
                onClick={() => setActiveTab('send')}
              >
                <i className="bi bi-send me-2"></i>
                Send Mailing
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'logs' ? 'active' : ''}`}
                onClick={() => setActiveTab('logs')}
              >
                <i className="bi bi-list-ul me-2"></i>
                Mailing Logs
              </button>
            </li>
            <li className="nav-item">
              <button
                className={`nav-link ${activeTab === 'stats' ? 'active' : ''}`}
                onClick={() => setActiveTab('stats')}
              >
                <i className="bi bi-graph-up me-2"></i>
                Statistics
              </button>
            </li>
          </ul>
        </div>
      </div>

      {activeTab === 'send' && (
        <div className="row">
          <div className="col-12">
            <MailingForm
            emailAddresses={emailAddresses || []}
            templates={templates || []}
              onSubmit={handleSendMailing}
              isLoading={createMailingMutation.isPending}
            />
          </div>
        </div>
      )}

      {activeTab === 'logs' && (
        <div className="row">
          <div className="col-12">
            <MailingLogs
              logs={filteredLogs.rows}
              total={filteredLogs.count}
              currentPage={filters.page}
              pageSize={filters.limit}
              filters={filters}
              onFilterChange={handleFilterChange}
              onPageChange={handlePageChange}
              onClearLogs={handleClearLogs}
              isLoading={loadingLogs}
              error={logsError}
              totalAllLogs={allLogs?.count || 0}
            />
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
        <div className="row">
          <div className="col-12">
            <MailingStats
              stats={stats}
              isLoading={loadingStats}
              error={statsError}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Mailing;
