import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const HealthCheck: React.FC = () => {
  const { data: health, isLoading, error, refetch } = useQuery({
    queryKey: ['health-check'],
    queryFn: () => apiService.getHealthCheck(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading) {
    return <LoadingSpinner text="Checking system health..." />;
  }

  if (error) {
    return (
      <div>
        <div className="row mb-4">
          <div className="col-12">
            <h1 className="h2 mb-0">System Health Check</h1>
            <p className="text-muted">Monitor the health status of your email mailing system</p>
          </div>
        </div>
        <ErrorMessage 
          message="Failed to check system health. The API might be unavailable." 
          onRetry={() => refetch()} 
        />
      </div>
    );
  }


  return (
    <div>
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="h2 mb-0">System Health Check</h1>
          <p className="text-muted">Monitor the health status of your email mailing system</p>
        </div>
      </div>

      <div className="row">
        <div className="col-md-8">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">System Status</h5>
              <button 
                className="btn btn-outline-primary btn-sm"
                onClick={() => refetch()}
              >
                <i className="bi bi-arrow-clockwise me-1"></i>
                Refresh
              </button>
            </div>
            <div className="card-body">
              {health && (
                <div className="row">
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Status</label>
                      <div>
                        <span className={`badge bg-${health.success ? 'success' : 'danger'} fs-6`}>
                          {health.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label fw-bold">Database</label>
                      <div>
                        <span className={`badge bg-${health.database === 'Connected' ? 'success' : 'danger'}`}>
                          {health.database}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="col-md-6">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Email Service</label>
                      <div>
                        <span className={`badge bg-${health.email === 'Connected' ? 'success' : 'danger'}`}>
                          {health.email}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <label className="form-label fw-bold">Last Check</label>
                      <div className="text-muted">
                        {new Date(health.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-md-4">
          <div className="card">
            <div className="card-header">
              <h5 className="card-title mb-0">Health Indicators</h5>
            </div>
            <div className="card-body">
              <div className="d-flex align-items-center mb-3">
                <div className={`badge bg-${health?.success ? 'success' : 'danger'} me-2`}>
                  API
                </div>
                <span className="text-muted">API Endpoint</span>
              </div>
              
              <div className="d-flex align-items-center mb-3">
                <div className={`badge bg-${health?.database === 'Connected' ? 'success' : 'danger'} me-2`}>
                  DB
                </div>
                <span className="text-muted">Database Connection</span>
              </div>
              
              <div className="d-flex align-items-center mb-3">
                <div className={`badge bg-${health?.email === 'Connected' ? 'success' : 'danger'} me-2`}>
                  SMTP
                </div>
                <span className="text-muted">SMTP Service</span>
              </div>
            </div>
          </div>

          <div className="card mt-3">
            <div className="card-header">
              <h5 className="card-title mb-0">Quick Actions</h5>
            </div>
            <div className="card-body">
              <button 
                className="btn btn-primary w-100 mb-2"
                onClick={() => refetch()}
              >
                <i className="bi bi-arrow-clockwise me-2"></i>
                Refresh Status
              </button>
              
              <button 
                className="btn btn-outline-secondary w-100"
                onClick={() => window.location.href = '/api/health'}
              >
                <i className="bi bi-box-arrow-up-right me-2"></i>
                View Raw Data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthCheck;
