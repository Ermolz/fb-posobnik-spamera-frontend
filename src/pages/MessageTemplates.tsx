import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiService } from '../services/api';
import type {MessageTemplate, CreateMessageTemplateRequest, UpdateMessageTemplateRequest} from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import SuccessMessage from '../components/SuccessMessage';
import MessageTemplateForm from '../components/MessageTemplateForm';
import MessageTemplateList from '../components/MessageTemplateList';
import MessageTemplatePreview from '../components/MessageTemplatePreview';

const MessageTemplates: React.FC = () => {
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<MessageTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<MessageTemplate | null>(null);
  const [filters, setFilters] = useState({
    search: '',
    name: '',
    sortBy: 'name' as 'name' | 'created_at',
    sortOrder: 'ASC' as 'ASC' | 'DESC'
  });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data: allTemplates, isLoading, error, refetch } = useQuery({
    queryKey: ['message-templates'],
    queryFn: () => apiService.getMessageTemplates(),
  });

  const data = React.useMemo(() => {
    if (!allTemplates) return [];
    
    let filtered = [...allTemplates];
    
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(template => 
        template.name.toLowerCase().includes(searchLower) ||
        template.subject.toLowerCase().includes(searchLower) ||
        template.content.toLowerCase().includes(searchLower)
      );
    }
    
    if (filters.name) {
      const nameLower = filters.name.toLowerCase();
      filtered = filtered.filter(template => 
        template.name.toLowerCase().includes(nameLower)
      );
    }
    
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      if (filters.sortBy === 'name') {
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
      } else {
        aValue = new Date(a.created_at).getTime();
        bValue = new Date(b.created_at).getTime();
      }
      
      if (filters.sortOrder === 'ASC') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
    
    return filtered;
  }, [allTemplates, filters]);

  const createMutation = useMutation({
    mutationFn: (data: CreateMessageTemplateRequest) => apiService.createMessageTemplate(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['message-templates'] });
      setShowForm(false);
      setSuccessMessage('Message template created successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateMessageTemplateRequest }) => 
      apiService.updateMessageTemplate(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['message-templates'] });
      setEditingTemplate(null);
      setSuccessMessage('Message template updated successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiService.deleteMessageTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['message-templates'] });
      setSuccessMessage('Message template deleted successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    },
  });

  const handleSearch = (search: string) => {
    setFilters(prev => ({ ...prev, search }));
  };

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleCreate = (data: CreateMessageTemplateRequest) => {
    createMutation.mutate(data);
  };

  const handleUpdate = (data: UpdateMessageTemplateRequest) => {
    if (editingTemplate) {
      updateMutation.mutate({ id: editingTemplate.id, data });
    }
  };

  const handleSubmit = (data: CreateMessageTemplateRequest | UpdateMessageTemplateRequest) => {
    if (editingTemplate) {
      handleUpdate(data as UpdateMessageTemplateRequest);
    } else {
      handleCreate(data as CreateMessageTemplateRequest);
    }
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Are you sure you want to delete this message template?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (template: MessageTemplate) => {
    setEditingTemplate(template);
    setShowForm(true);
  };

  const handlePreview = (template: MessageTemplate) => {
    setPreviewTemplate(template);
    setShowPreview(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingTemplate(null);
  };

  const handleClosePreview = () => {
    setShowPreview(false);
    setPreviewTemplate(null);
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading message templates..." />;
  }

  return (
    <div>
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="h2 mb-0">Message Templates</h1>
              <p className="text-muted">Create and manage your email templates</p>
            </div>
            <button 
              className="btn btn-primary"
              onClick={() => setShowForm(true)}
            >
              <i className="bi bi-plus-circle me-2"></i>
              Create Template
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
              message="Failed to load message templates" 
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
                    placeholder="Search by name..."
                    value={filters.search}
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Filter by name..."
                    value={filters.name}
                    onChange={(e) => handleFilterChange('name', e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <label className="form-label">Sort By</label>
                  <select
                    className="form-select"
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  >
                    <option value="name">Name</option>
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

      {/* Message Templates List */}
      <div className="row">
        <div className="col-12">
          <MessageTemplateList
            templates={data || []}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onPreview={handlePreview}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Message Template Form Modal */}
      {showForm && (
        <MessageTemplateForm
          template={editingTemplate}
          onSubmit={handleSubmit}
          onClose={handleCloseForm}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      )}

      {/* Message Template Preview Modal */}
      {showPreview && previewTemplate && (
        <MessageTemplatePreview
          template={previewTemplate}
          onClose={handleClosePreview}
        />
      )}
    </div>
  );
};

export default MessageTemplates;
