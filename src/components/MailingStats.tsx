import React from 'react';
import type {MailingStats as MailingStatsType} from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

interface MailingStatsProps {
  stats: MailingStatsType | undefined;
  isLoading: boolean;
  error: any;
}

const MailingStats: React.FC<MailingStatsProps> = ({
  stats,
  isLoading,
  error
}) => {
  if (isLoading) {
    return <LoadingSpinner text="Loading mailing statistics..." />;
  }

  if (error) {
    return (
      <div className="card">
        <div className="card-body">
          <ErrorMessage message="Failed to load mailing statistics" />
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="card">
        <div className="card-body text-center py-5">
          <i className="bi bi-graph-up display-1 text-muted"></i>
          <h5 className="mt-3">No statistics available</h5>
          <p className="text-muted">Statistics will appear here after sending emails.</p>
        </div>
      </div>
    );
  }

  const safeStats = {
    totalSent: stats.totalSent || 0,
    totalFailed: stats.totalFailed || 0,
    totalPending: stats.totalPending || 0,
    successRate: stats.successRate || 0
  };

  const totalEmails = safeStats.totalSent + safeStats.totalFailed + safeStats.totalPending;
  const failureRate = totalEmails > 0 ? ((safeStats.totalFailed / totalEmails) * 100).toFixed(1) : '0.0';

  return (
    <div>
      {/* Summary Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="card-title">{safeStats.totalSent}</h4>
                  <p className="card-text">Emails Sent</p>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-check-circle fs-1"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card bg-danger text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="card-title">{safeStats.totalFailed}</h4>
                  <p className="card-text">Failed</p>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-x-circle fs-1"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="card-title">{safeStats.totalPending}</h4>
                  <p className="card-text">Pending</p>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-clock fs-1"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="card-title">{Math.round(safeStats.successRate * 100)}%</h4>
                  <p className="card-text">Success Rate</p>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-graph-up fs-1"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Statistics */}
      <div className="row">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Performance Metrics</h5>
            </div>
            <div className="card-body">
              <div className="row text-center">
                <div className="col-6">
                  <div className="border-end">
                    <div className="text-success fw-bold fs-3">{safeStats.totalSent}</div>
                    <small className="text-muted">Successfully Sent</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-danger fw-bold fs-3">{safeStats.totalFailed}</div>
                  <small className="text-muted">Failed Attempts</small>
                </div>
              </div>
              
              <hr />
              
              <div className="row text-center">
                <div className="col-6">
                  <div className="border-end">
                    <div className="text-warning fw-bold fs-3">{safeStats.totalPending}</div>
                    <small className="text-muted">Pending</small>
                  </div>
                </div>
                <div className="col-6">
                  <div className="text-info fw-bold fs-3">{Math.round(safeStats.successRate * 100)}%</div>
                  <small className="text-muted">Success Rate</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">System Health</h5>
            </div>
            <div className="card-body">
              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span>Success Rate</span>
                  <span className="fw-bold">{Math.round(safeStats.successRate * 100)}%</span>
                </div>
                <div className="progress">
                  <div 
                    className="progress-bar bg-success" 
                    style={{ width: `${safeStats.successRate * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="mb-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span>Failure Rate</span>
                  <span className="fw-bold">{failureRate}%</span>
                </div>
                <div className="progress">
                  <div 
                    className="progress-bar bg-danger" 
                    style={{ width: `${parseFloat(failureRate)}%` }}
                  ></div>
                </div>
              </div>

              <div className="mt-4">
                <div className="row text-center">
                  <div className="col-4">
                    <div className="text-success fw-bold">{safeStats.totalSent}</div>
                    <small className="text-muted">Sent</small>
                  </div>
                  <div className="col-4">
                    <div className="text-danger fw-bold">{safeStats.totalFailed}</div>
                    <small className="text-muted">Failed</small>
                  </div>
                  <div className="col-4">
                    <div className="text-warning fw-bold">{safeStats.totalPending}</div>
                    <small className="text-muted">Pending</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Information */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Summary</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-4">
                  <div className="text-center">
                    <i className="bi bi-envelope-check text-success fs-1"></i>
                    <h6 className="mt-2">Total Processed</h6>
                    <p className="text-muted">{totalEmails} emails</p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="text-center">
                    <i className="bi bi-speedometer2 text-info fs-1"></i>
                    <h6 className="mt-2">Success Rate</h6>
                    <p className="text-muted">{Math.round(safeStats.successRate * 100)}%</p>
                  </div>
                </div>
                <div className="col-md-4">
                  <div className="text-center">
                    <i className="bi bi-exclamation-triangle text-warning fs-1"></i>
                    <h6 className="mt-2">Failure Rate</h6>
                    <p className="text-muted">{failureRate}%</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MailingStats;
