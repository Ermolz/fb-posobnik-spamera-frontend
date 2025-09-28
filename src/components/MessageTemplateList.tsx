import React from 'react';
import type {MessageTemplate} from '../types';

interface MessageTemplateListProps {
  templates: MessageTemplate[];
  onEdit: (template: MessageTemplate) => void;
  onDelete: (id: number) => void;
  onPreview: (template: MessageTemplate) => void;
  isLoading?: boolean;
}

const MessageTemplateList: React.FC<MessageTemplateListProps> = ({
  templates,
  onEdit,
  onDelete,
  onPreview,
  isLoading = false
}) => {
  const templateList = Array.isArray(templates) ? templates : [];

  if (templateList.length === 0 && !isLoading) {
    return (
      <div className="card">
        <div className="card-body text-center py-5">
          <i className="bi bi-file-text display-1 text-muted"></i>
          <h5 className="mt-3">No message templates found</h5>
          <p className="text-muted">Start by creating your first message template.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="card-title mb-0">
          Message Templates ({templateList.length})
        </h5>
      </div>

      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Subject</th>
                <th>Created</th>
                <th style={{width: '150px'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {templateList.map((template) => (
                <tr key={template.id}>
                  <td>
                    <div className="d-flex align-items-center">
                      <i className="bi bi-file-text me-2 text-muted"></i>
                      <span className="fw-medium">{template.name}</span>
                    </div>
                  </td>
                  <td>
                    <div className="text-truncate" style={{ maxWidth: '200px' }} title={template.subject}>
                      {template.subject}
                    </div>
                  </td>
                  <td>
                    <small className="text-muted">
                      {new Date(template.created_at).toLocaleDateString()}
                    </small>
                  </td>
                  <td>
                    <div className="btn-group btn-group-sm" role="group">
                      <button
                        type="button"
                        className="btn btn-outline-info"
                        onClick={() => onPreview(template)}
                        title="Preview"
                      >
                        <i className="bi bi-eye"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => onEdit(template)}
                        title="Edit"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => onDelete(template.id)}
                        title="Delete"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MessageTemplateList;
