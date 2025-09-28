import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import type {EmailAddress, CreateEmailAddressRequest, UpdateEmailAddressRequest} from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import EmailAddressForm from '../components/EmailAddressForm';
import EmailAddressList from '../components/EmailAddressList';

const EmailAddresses: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<EmailAddress | null>(null);
  const [filters, setFilters] = useState({
    search: '',
    first_name: '',
    last_name: '',
    sortBy: 'last_name' as 'first_name' | 'last_name' | 'email' | 'created_at',
    sortOrder: 'ASC' as 'ASC' | 'DESC'
  });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['email-addresses', filters],
    queryFn: () => apiService.getEmailAddresses(filters),
  });


  const createMutation = useMutation({
    mutationFn: (data: CreateEmailAddressRequest) => apiService.createEmailAddress(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-addresses'] });
      setShowForm(false);
      setSuccessMessage('Email address created successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateEmailAddressRequest }) => 
      apiService.updateEmailAddress(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-addresses'] });
      setEditingAddress(null);
      setSuccessMessage('Email address updated successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiService.deleteEmailAddress(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-addresses'] });
      setSuccessMessage('Email address deleted successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const handleSearch = (search: string) => {
    setFilters(prev => ({ ...prev, search }));
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleCreate = (data: CreateEmailAddressRequest) => {
    createMutation.mutate(data);
  };

  const handleUpdate = (data: UpdateEmailAddressRequest) => {
    if (editingAddress) {
      updateMutation.mutate({ id: editingAddress.id, data });
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this email address?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (address: EmailAddress) => {
    setEditingAddress(address);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingAddress(null);
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading email addresses..." />;
  }

  return (
    <div>
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-0">Email Addresses</h1>
              <p className="text-muted">Manage your email address list</p>
            </div>
            <button 
              className="btn btn-primary"
              onClick={() => setShowForm(true)}
            >
              <i className="bi bi-plus-circle me-2"></i>
              Add Email Address
            </button>
          </div>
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

      {error && (
        <div className="row mb-4">
          <div className="col-12">
            <ErrorMessage 
              message="Failed to load email addresses" 
              onRetry={() => refetch()} 
            />
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="row g-3">
                <div className="col-md-4">
                  <label className="form-label">Search</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Search by email or name..."
                    value={filters.search}
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">First Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Filter by first name..."
                    value={filters.first_name}
                    onChange={(e) => handleFilterChange('first_name', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Sort By</label>
                  <select
                    className="form-select"
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  >
                    <option value="last_name">Last Name</option>
                    <option value="first_name">First Name</option>
                    <option value="email">Email</option>
                    <option value="created_at">Created Date</option>
                  </select>
                </div>
                <div className="col-md-2">
                  <label className="form-label">Order</label>
                  <select
                    className="form-select"
                    value={filters.sortOrder}
                    onChange={(e) => handleFilterChange('sortOrder', e.target.value)}
                  >
                    <option value="ASC">Ascending</option>
                    <option value="DESC">Descending</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Email Address List */}
      <div className="row">
        <div className="col-12">
          <EmailAddressList
            addresses={data || []}
            onEdit={handleEdit}
            onDelete={handleDelete}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Email Address Form Modal */}
      {showForm && (
        <EmailAddressForm
          address={editingAddress}
          onSubmit={editingAddress ? handleUpdate : handleCreate}
          onClose={handleCloseForm}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}
    </div>
  );
};

export default EmailAddresses;
