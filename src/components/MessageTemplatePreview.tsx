import React, { useState } from 'react';
import type {MessageTemplate} from '../types';
import { apiService } from '../services/api';
import ErrorMessage from '../components/ErrorMessage';

interface MessageTemplatePreviewProps {
  template: MessageTemplate;
  onClose: () => void;
}

const MessageTemplatePreview: React.FC<MessageTemplatePreviewProps> = ({
  template,
  onClose
}) => {
  const [placeholders, setPlaceholders] = useState({
    first_name: 'John',
    last_name: 'Doe',
    middle_name: 'Michael',
    email: 'john.doe@example.com'
  });

  const [previewData, setPreviewData] = useState<{ subject: string; content: string } | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePlaceholderChange = (key: string, value: string) => {
    setPlaceholders(prev => ({ ...prev, [key]: value }));
  };

  const handlePreview = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await apiService.getTemplateWithPlaceholders(template.id, placeholders);
      setPreviewData(result);
    } catch (err) {
      console.error('Preview error:', err);
      setError('Failed to generate preview');
    } finally {
      setIsLoading(false);
    }
  };

  const renderPreview = () => {
    if (previewData) {
      return (
        <div>
          <div className="mb-3">
            <strong>Subject:</strong>
            <div className="border p-2 bg-light mt-1">
              {previewData.subject}
            </div>
          </div>
          <div>
            <strong>Content:</strong>
            <div className="border p-3 bg-light mt-1" style={{ whiteSpace: 'pre-wrap' }}>
              {previewData.content}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div>
        <div className="mb-3">
          <strong>Subject:</strong>
          <div className="border p-2 bg-light mt-1">
            {template.subject}
          </div>
        </div>
        <div>
          <strong>Content:</strong>
          <div className="border p-3 bg-light mt-1" style={{ whiteSpace: 'pre-wrap' }}>
            {template.content}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-xl">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              Preview: {template.name}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
            ></button>
          </div>

          <div className="modal-body">
            <div className="row">
              {/* Placeholders */}
              <div className="col-md-4">
                <div className="card">
                  <div className="card-header">
                    <h6 className="card-title mb-0">Test Placeholders</h6>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <label className="form-label">First Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={placeholders.first_name}
                        onChange={(e) => handlePlaceholderChange('first_name', e.target.value)}
                        placeholder="Enter test first name"
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Last Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={placeholders.last_name}
                        onChange={(e) => handlePlaceholderChange('last_name', e.target.value)}
                        placeholder="Enter test last name"
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Middle Name</label>
                      <input
                        type="text"
                        className="form-control"
                        value={placeholders.middle_name}
                        onChange={(e) => handlePlaceholderChange('middle_name', e.target.value)}
                        placeholder="Enter test middle name"
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={placeholders.email}
                        onChange={(e) => handlePlaceholderChange('email', e.target.value)}
                        placeholder="Enter test email"
                      />
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary w-100"
                      onClick={handlePreview}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Generating Preview...
                        </>
                      ) : (
                        'Generate Preview'
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Preview */}
              <div className="col-md-8">
                <div className="card">
                  <div className="card-header d-flex justify-content-between align-items-center">
                    <h6 className="card-title mb-0">Email Preview</h6>
                    <small className="text-muted">
                      <span className="badge bg-success">Available</span>
                    </small>
                  </div>
                  <div className="card-body">
                    {error && (
                      <ErrorMessage message="Failed to generate preview" />
                    )}
                    {renderPreview()}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageTemplatePreview;
