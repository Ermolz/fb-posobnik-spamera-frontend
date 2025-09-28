import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const Dashboard: React.FC = () => {
  const { data: emailAddresses, isLoading: loadingAddresses, error: addressesError } = useQuery({
    queryKey: ['email-addresses', 'dashboard'],
    queryFn: () => apiService.getEmailAddresses(),
  });

  const { data: templates, isLoading: loadingTemplates, error: templatesError } = useQuery({
    queryKey: ['message-templates', 'dashboard'],
    queryFn: () => apiService.getMessageTemplates(),
  });

  const { data: stats, isLoading: loadingStats, error: statsError } = useQuery({
    queryKey: ['mailing-stats'],
    queryFn: () => apiService.getMailingStats(),
  });

  const { data: health, isLoading: loadingHealth, error: healthError } = useQuery({
    queryKey: ['health-check'],
    queryFn: () => apiService.getHealthCheck(),
  });

  if (loadingAddresses || loadingTemplates || loadingStats || loadingHealth) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  const hasError = addressesError || templatesError || statsError || healthError;

  return (
    <div>
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="h2 mb-0">Dashboard</h1>
          <p className="text-muted">Overview of your email mailing system</p>
        </div>
      </div>

      {hasError && (
        <div className="row mb-4">
          <div className="col-12">
            <ErrorMessage 
              message="Failed to load dashboard data. Please try again." 
              onRetry={() => window.location.reload()} 
            />
          </div>
        </div>
      )}

      {/* Quick Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-3 mb-3">
          <div className="card bg-primary text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="card-title">{emailAddresses?.length || 0}</h4>
                  <p className="card-text">Email Addresses</p>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-envelope fs-1"></i>
                </div>
              </div>
              <Link to="/email-addresses" className="btn btn-light btn-sm">
                Manage
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card bg-success text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="card-title">{templates?.length || 0}</h4>
                  <p className="card-text">Message Templates</p>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-file-text fs-1"></i>
                </div>
              </div>
              <Link to="/templates" className="btn btn-light btn-sm">
                Manage
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card bg-info text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="card-title">{stats?.totalSent || 0}</h4>
                  <p className="card-text">Emails Sent</p>
                </div>
                <div className="align-self-center">
                  <i className="bi bi-send fs-1"></i>
                </div>
              </div>
              <Link to="/mailing" className="btn btn-light btn-sm">
                View Logs
              </Link>
            </div>
          </div>
        </div>

        <div className="col-md-3 mb-3">
          <div className="card bg-warning text-white">
            <div className="card-body">
              <div className="d-flex justify-content-between">
                <div>
                  <h4 className="card-title">{stats?.successRate ? `${Math.round(stats.successRate * 100)}%` : '0%'}</h4>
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

      {/* System Status */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">System Status</h5>
            </div>
            <div className="card-body">
              {health ? (
                <div>
                  <div className="d-flex align-items-center mb-2">
                    <div className={`badge bg-${health.success ? 'success' : 'danger'} me-2`}>
                      {health.status}
                    </div>
                    <small className="text-muted">
                      {new Date(health.timestamp).toLocaleString()}
                    </small>
                  </div>
                  <div className="row text-center">
                    <div className="col-6">
                      <div className={`badge bg-${health.database === 'Connected' ? 'success' : 'danger'}`}>
                        Database: {health.database}
                      </div>
                    </div>
                    <div className="col-6">
                      <div className={`badge bg-${health.email === 'Connected' ? 'success' : 'danger'}`}>
                        Email: {health.email}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-muted">Unable to check system status</div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Mailing Statistics</h5>
            </div>
            <div className="card-body">
              {stats ? (
                <div className="row text-center">
                  <div className="col-4">
                    <div className="text-success fw-bold">{stats.totalSent}</div>
                    <small className="text-muted">Sent</small>
                  </div>
                  <div className="col-4">
                    <div className="text-danger fw-bold">{stats.totalFailed}</div>
                    <small className="text-muted">Failed</small>
                  </div>
                  <div className="col-4">
                    <div className="text-warning fw-bold">{stats.totalPending}</div>
                    <small className="text-muted">Pending</small>
                  </div>
                </div>
              ) : (
                <div className="text-muted">No statistics available</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="row">
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Quick Actions</h5>
            </div>
            <div className="card-body">
              <div className="row">
                <div className="col-md-3 mb-2">
                  <Link to="/email-addresses" className="btn btn-outline-primary w-100">
                    <i className="bi bi-plus-circle me-2"></i>
                    Add Email Address
                  </Link>
                </div>
                <div className="col-md-3 mb-2">
                  <Link to="/templates" className="btn btn-outline-success w-100">
                    <i className="bi bi-plus-circle me-2"></i>
                    Create Template
                  </Link>
                </div>
                <div className="col-md-3 mb-2">
                  <Link to="/mailing" className="btn btn-outline-info w-100">
                    <i className="bi bi-send me-2"></i>
                    Send Mailing
                  </Link>
                </div>
                <div className="col-md-3 mb-2">
                  <Link to="/health" className="btn btn-outline-secondary w-100">
                    <i className="bi bi-heart-pulse me-2"></i>
                    System Health
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
