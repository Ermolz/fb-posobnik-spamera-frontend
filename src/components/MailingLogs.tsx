import React from 'react';
import type {MailingLog, MailingLogFilters} from '../types';

interface MailingLogsProps {
  logs: MailingLog[];
  total: number;
  currentPage: number;
  pageSize: number;
  filters: MailingLogFilters;
  onFilterChange: (key: string, value: any) => void;
  onPageChange: (page: number) => void;
  onClearLogs: () => void;
  isLoading?: boolean;
  error?: any;
  totalAllLogs?: number;
}

const MailingLogs: React.FC<MailingLogsProps> = ({
  logs,
  total,
  currentPage,
  pageSize,
  filters,
  onFilterChange,
  onPageChange,
  onClearLogs,
  isLoading = false,
  error,
  totalAllLogs = 0
}) => {
  const totalPages = Math.ceil(total / pageSize);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      sent: { class: 'success', icon: 'check-circle' },
      failed: { class: 'danger', icon: 'x-circle' },
      pending: { class: 'warning', icon: 'clock' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || { class: 'secondary', icon: 'question-circle' };
    
    return (
      <span className={`badge bg-${config.class}`}>
        <i className={`bi bi-${config.icon} me-1`}></i>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  if (error) {
    return (
      <div className="card">
        <div className="card-body">
          <div className="alert alert-danger">
            <strong>Error:</strong> Failed to load mailing logs. Please try again.
          </div>
        </div>
      </div>
    );
  }

  if (logs.length === 0 && !isLoading) {
    const hasActiveFilters = filters.status || filters.email_address_id || filters.template_id || filters.dateFrom || filters.dateTo;
    
    return (
      <div className="card">
        <div className="card-body text-center py-5">
          <i className="bi bi-list-ul display-1 text-muted"></i>
          {hasActiveFilters ? (
            <>
              <h5 className="mt-3">No logs match your filters</h5>
              <p className="text-muted">
                Found {totalAllLogs} total logs, but none match the current filters.
                <br />
                Try adjusting your filter criteria or <button 
                  className="btn btn-link p-0 text-decoration-underline" 
                  onClick={() => {
                    onFilterChange('status', undefined);
                    onFilterChange('email_address_id', undefined);
                    onFilterChange('template_id', undefined);
                    onFilterChange('dateFrom', '');
                    onFilterChange('dateTo', '');
                  }}
                >
                  clear all filters
                </button> to see all logs.
              </p>
            </>
          ) : (
            <>
              <h5 className="mt-3">No mailing logs found</h5>
              <p className="text-muted">Mailing logs will appear here after sending emails.</p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="card mb-4">
        <div className="card-header">
          <h5 className="card-title mb-0">Filters</h5>
        </div>
        <div className="card-body">
          <div className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Status</label>
              <select
                className="form-select"
                value={filters.status || ''}
                onChange={(e) => onFilterChange('status', e.target.value || undefined)}
              >
                <option value="">All Status</option>
                <option value="sent">Sent</option>
                <option value="failed">Failed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            <div className="col-md-3">
              <label className="form-label">Date From</label>
              <input
                type="date"
                className="form-control"
                value={filters.dateFrom || ''}
                onChange={(e) => onFilterChange('dateFrom', e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Date To</label>
              <input
                type="date"
                className="form-control"
                value={filters.dateTo || ''}
                onChange={(e) => onFilterChange('dateTo', e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Actions</label>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={onClearLogs}
                >
                  <i className="bi bi-trash me-1"></i>
                  Clear Old Logs
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header d-flex justify-content-between align-items-center">
          <h5 className="card-title mb-0">
            Mailing Logs ({total})
          </h5>
          <small className="text-muted">
            Page {currentPage} of {totalPages}
          </small>
        </div>

        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr>
                  <th>Email</th>
                  <th>Template</th>
                  <th>Status</th>
                  <th>Sent At</th>
                  <th>Error</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        <i className="bi bi-envelope me-2 text-muted"></i>
                        <div>
                          <div className="fw-medium">{log.emailAddress.email}</div>
                          {log.emailAddress.first_name && (
                            <small className="text-muted">{log.emailAddress.first_name} {log.emailAddress.last_name}</small>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div>
                        <div className="fw-medium">{log.template?.name || 'N/A'}</div>
                        <small className="text-muted">{log.subject}</small>
                      </div>
                    </td>
                    <td>
                      {getStatusBadge(log.status)}
                    </td>
                    <td>
                      {log.sent_at ? (
                        <small className="text-muted">
                          {new Date(log.sent_at).toLocaleString()}
                        </small>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                    <td>
                      {log.error_message ? (
                        <span className="text-danger small" title={log.error_message}>
                          {log.error_message.length > 50 
                            ? `${log.error_message.substring(0, 50)}...` 
                            : log.error_message
                          }
                        </span>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {totalPages > 1 && (
          <div className="card-footer">
            <nav aria-label="Mailing logs pagination">
              <ul className="pagination pagination-sm justify-content-center mb-0">
                <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>
                </li>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <li
                      key={pageNum}
                      className={`page-item ${currentPage === pageNum ? 'active' : ''}`}
                    >
                      <button
                        className="page-link"
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum}
                      </button>
                    </li>
                  );
                })}

                <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default MailingLogs;
