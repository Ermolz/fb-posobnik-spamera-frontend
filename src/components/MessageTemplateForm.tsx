import React, { useState, useEffect } from 'react';
import type {MessageTemplate, CreateMessageTemplateRequest, UpdateMessageTemplateRequest} from '../types';

interface MessageTemplateFormProps {
  template?: MessageTemplate | null;
  onSubmit: (data: CreateMessageTemplateRequest | UpdateMessageTemplateRequest) => void;
  onClose: () => void;
  isLoading?: boolean;
}

const MessageTemplateForm: React.FC<MessageTemplateFormProps> = ({
  template,
  onSubmit,
  onClose,
  isLoading = false
}) => {
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    content: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        subject: template.subject,
        content: template.content
      });
    }
  }, [template]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Template name is required';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = 'Subject is required';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    onSubmit(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-xl">
        <div className="modal-content">
          <div className="modal-header">
            <h5 className="modal-title">
              {template ? 'Edit Message Template' : 'Create New Message Template'}
            </h5>
            <button
              type="button"
              className="btn-close"
              onClick={onClose}
              disabled={isLoading}
            ></button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              <div className="row">
                <div className="col-md-6">
                  <div className="mb-3">
                    <label className="form-label">
                      Template Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isLoading}
                      placeholder="Enter template name"
                    />
                    {errors.name && (
                      <div className="invalid-feedback">{errors.name}</div>
                    )}
                  </div>
                </div>

              </div>

              <div className="row">
                <div className="col-12">
                  <div className="mb-3">
                    <label className="form-label">
                      Subject <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control ${errors.subject ? 'is-invalid' : ''}`}
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      disabled={isLoading}
                      placeholder="Enter email subject"
                    />
                    {errors.subject && (
                      <div className="invalid-feedback">{errors.subject}</div>
                    )}
                    <div className="form-text">
                      Use placeholders like {'{name}'}, {'{email}'}, {'{company}'} for personalization
                    </div>
                  </div>
                </div>
              </div>

              <div className="row">
                <div className="col-12">
                  <div className="mb-3">
                    <label className="form-label">
                      Content <span className="text-danger">*</span>
                    </label>
                    <textarea
                      className={`form-control ${errors.content ? 'is-invalid' : ''}`}
                      name="content"
                      value={formData.content}
                      onChange={handleChange}
                      disabled={isLoading}
                      rows={10}
                      placeholder="Enter email content"
                    />
                    {errors.content && (
                      <div className="invalid-feedback">{errors.content}</div>
                    )}
                    <div className="form-text">
                      Use placeholders like {'{first_name}'}, {'{last_name}'}, {'{email}'} for personalization.
                      HTML is supported.
                    </div>
                  </div>
                </div>
              </div>

              {/* Preview Section */}
              <div className="row">
                <div className="col-12">
                  <div className="card">
                    <div className="card-header">
                      <h6 className="card-title mb-0">Preview</h6>
                    </div>
                    <div className="card-body">
                      <div className="border p-3 bg-light">
                        <div className="mb-2">
                          <strong>Subject:</strong> {formData.subject || 'Enter subject...'}
                        </div>
                        <div>
                          <strong>Content:</strong>
                          <div className="mt-2" style={{ whiteSpace: 'pre-wrap' }}>
                            {formData.content || 'Enter content...'}
                          </div>
                        </div>
                      </div>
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
                disabled={isLoading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    {template ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  template ? 'Update' : 'Create'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MessageTemplateForm;
