import React, { useState } from 'react';
import type {EmailAddress, MessageTemplate, CreateMailingRequest} from '../types';

interface MailingFormProps {
  emailAddresses: EmailAddress[];
  templates: MessageTemplate[];
  onSubmit: (data: CreateMailingRequest) => void;
  isLoading?: boolean;
}

const MailingForm: React.FC<MailingFormProps> = ({
  emailAddresses,
  templates,
  onSubmit,
  isLoading = false
}) => {
  const templatesLoaded = templates && templates.length > 0;
  const [formData, setFormData] = useState({
    selectedAddresses: [] as number[],
    templateId: 0,
    customSubject: '',
    customBody: '',
    useCustomContent: false,
    useCustomOnly: false
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showTemplateWarning, setShowTemplateWarning] = useState(false);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.selectedAddresses.length === 0) {
      newErrors.selectedAddresses = 'Please select at least one email address';
    }

    if (formData.useCustomOnly) {
      if (!formData.customSubject.trim()) {
        newErrors.customSubject = 'Subject is required';
      }
      if (!formData.customBody.trim()) {
        newErrors.customBody = 'Message content is required';
      }
    } else {
      if (formData.templateId === 0) {
        newErrors.templateId = 'Please select a message template';
      }

      if (formData.useCustomContent) {
        if (!formData.customSubject.trim()) {
          newErrors.customSubject = 'Custom subject is required when using custom content';
        }
        if (!formData.customBody.trim()) {
          newErrors.customBody = 'Custom body is required when using custom content';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const submitData: CreateMailingRequest = {
      selectedAddresses: formData.selectedAddresses
    };

    if (formData.useCustomOnly) {
      submitData.customSubject = formData.customSubject;
      submitData.customContent = formData.customBody;
    } else if (formData.useCustomContent) {
      submitData.customSubject = formData.customSubject;
      submitData.customContent = formData.customBody;
    } else {
      submitData.templateId = formData.templateId;
    }

    console.log('Sending mailing data:', submitData);
    onSubmit(submitData);
  };

  const handleEmailAddressToggle = (id: number) => {
    setFormData(prev => ({
      ...prev,
      selectedAddresses: prev.selectedAddresses.includes(id)
        ? prev.selectedAddresses.filter(addrId => addrId !== id)
        : [...prev.selectedAddresses, id]
    }));

    if (errors.selectedAddresses) {
      setErrors(prev => ({ ...prev, selectedAddresses: '' }));
    }
  };

  const handleSelectAll = () => {
    const allIds = emailAddresses.map(addr => addr.id);
    setFormData(prev => ({
      ...prev,
      selectedAddresses: prev.selectedAddresses.length === allIds.length ? [] : allIds
    }));
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      };

      const currentTemplate = templates.find(t => t.id === Number(newData.templateId));
      console.log('Template change:', { 
        name, 
        value, 
        checked, 
        currentTemplate, 
        useCustomContent: newData.useCustomContent,
        templates: templates,
        templateId: newData.templateId
      });

      if (name === 'useCustomContent' && checked && currentTemplate) {
        console.log('Auto-filling custom content with template:', currentTemplate);
        newData.customSubject = currentTemplate.subject;
        newData.customBody = currentTemplate.content;
      }
      
      if (name === 'templateId' && newData.useCustomContent && currentTemplate) {
        console.log('Template changed with custom content enabled, auto-filling:', currentTemplate);
        newData.customSubject = currentTemplate.subject;
        newData.customBody = currentTemplate.content;
      }
      
      if (name === 'useCustomContent' && checked && !currentTemplate) {
        console.log('Custom content enabled but no template selected');
        setShowTemplateWarning(true);
      }
      
      if (name === 'templateId' && Number(newData.templateId) !== 0) {
        setShowTemplateWarning(false);
      }

      return newData;
    });

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const selectedTemplate = templates.find(t => t.id === Number(formData.templateId));

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="card-title mb-0">Send New Mailing</h5>
      </div>
      <div className="card-body">
        {!templatesLoaded && (
          <div className="alert alert-warning">
            <i className="bi bi-exclamation-triangle me-2"></i>
            Loading templates... Please wait before selecting a template.
          </div>
        )}
        
        {showTemplateWarning && (
          <div className="alert alert-info">
            <i className="bi bi-info-circle me-2"></i>
            Please select a template first to auto-fill custom content fields.
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="row">
            <div className="col-md-6">
              <div className="mb-4">
                <label className="form-label">
                  Select Email Addresses <span className="text-danger">*</span>
                </label>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <small className="text-muted">
                    {formData.selectedAddresses.length} of {emailAddresses.length} selected
                  </small>
                  <button
                    type="button"
                    className="btn btn-outline-primary btn-sm"
                    onClick={handleSelectAll}
                  >
                    {formData.selectedAddresses.length === emailAddresses.length ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <div className={`border rounded p-3 ${errors.selectedAddresses ? 'border-danger' : ''}`} style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  {emailAddresses.map((address) => (
                    <div key={address.id} className="form-check">
                      <input
                        type="checkbox"
                        className="form-check-input"
                        id={`email-${address.id}`}
                        checked={formData.selectedAddresses.includes(address.id)}
                        onChange={() => handleEmailAddressToggle(address.id)}
                        disabled={isLoading}
                      />
                      <label className="form-check-label" htmlFor={`email-${address.id}`}>
                        {address.email}
                        {address.first_name && <span className="text-muted"> ({address.first_name} {address.last_name})</span>}
                      </label>
                    </div>
                  ))}
                </div>
                {errors.selectedAddresses && (
                  <div className="text-danger small mt-1">{errors.selectedAddresses}</div>
                )}
              </div>
            </div>

          </div>

          <div className="row">
            <div className="col-12">
              <div className="mb-4">
                <label className="form-label">Mailing Mode</label>
                <div className="row">
                  <div className="col-md-4">
                    <div className="form-check">
                      <input
                        type="radio"
                        className="form-check-input"
                        name="mailingMode"
                        id="templateMode"
                        checked={!formData.useCustomOnly}
                        onChange={() => setFormData(prev => ({ ...prev, useCustomOnly: false, useCustomContent: false }))}
                        disabled={isLoading}
                      />
                      <label className="form-check-label" htmlFor="templateMode">
                        <strong>Use Template</strong>
                        <br />
                        <small className="text-muted">Send using a predefined template</small>
                      </label>
                    </div>
                  </div>
                  <div className="col-md-4">
                    <div className="form-check">
                      <input
                        type="radio"
                        className="form-check-input"
                        name="mailingMode"
                        id="customMode"
                        checked={formData.useCustomOnly}
                        onChange={() => setFormData(prev => ({ ...prev, useCustomOnly: true, useCustomContent: false, templateId: 0 }))}
                        disabled={isLoading}
                      />
                      <label className="form-check-label" htmlFor="customMode">
                        <strong>Custom Message</strong>
                        <br />
                        <small className="text-muted">Write your own message from scratch</small>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="row">

            {!formData.useCustomOnly && (
              <div className="col-md-6">
              <div className="mb-4">
                <label className="form-label">
                  Message Template <span className="text-danger">*</span>
                </label>
                <select
                  className={`form-select ${errors.templateId ? 'is-invalid' : ''}`}
                  name="templateId"
                  value={formData.templateId}
                  onChange={handleChange}
                  disabled={isLoading || !templatesLoaded}
                >
                  <option value={0}>Select a template...</option>
                  {templates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
                {errors.templateId && (
                  <div className="invalid-feedback">{errors.templateId}</div>
                )}
              </div>

              <div className="mb-4">
                <div className="form-check">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    name="useCustomContent"
                    checked={formData.useCustomContent}
                    onChange={handleChange}
                    disabled={isLoading}
                    id="useCustomContent"
                  />
                  <label className="form-check-label" htmlFor="useCustomContent">
                    Use custom subject and body (override template)
                  </label>
                </div>
              </div>
            </div>
            )}

          {!formData.useCustomOnly && formData.useCustomContent && (
            <div className="row">
              <div className="col-12">
                <div className="mb-3">
                  <label className="form-label">
                    Custom Subject <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.customSubject ? 'is-invalid' : ''}`}
                    name="customSubject"
                    value={formData.customSubject}
                    onChange={handleChange}
                    disabled={isLoading}
                    placeholder="Enter custom subject"
                  />
                  {errors.customSubject && (
                    <div className="invalid-feedback">{errors.customSubject}</div>
                  )}
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    Custom Body <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className={`form-control ${errors.customBody ? 'is-invalid' : ''}`}
                    name="customBody"
                    value={formData.customBody}
                    onChange={handleChange}
                    disabled={isLoading}
                    rows={6}
                    placeholder="Enter custom body content"
                  />
                  {errors.customBody && (
                    <div className="invalid-feedback">{errors.customBody}</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {formData.useCustomOnly && (
            <div className="row">
              <div className="col-12">
                <div className="mb-3">
                  <label className="form-label">
                    Subject <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    className={`form-control ${errors.customSubject ? 'is-invalid' : ''}`}
                    name="customSubject"
                    value={formData.customSubject}
                    onChange={handleChange}
                    disabled={isLoading}
                    placeholder="Enter email subject"
                  />
                  {errors.customSubject && (
                    <div className="invalid-feedback">{errors.customSubject}</div>
                  )}
                </div>
                <div className="mb-3">
                  <label className="form-label">
                    Message Content <span className="text-danger">*</span>
                  </label>
                  <textarea
                    className={`form-control ${errors.customBody ? 'is-invalid' : ''}`}
                    name="customBody"
                    value={formData.customBody}
                    onChange={handleChange}
                    disabled={isLoading}
                    rows={8}
                    placeholder="Enter your message content (HTML supported)"
                  />
                  {errors.customBody && (
                    <div className="invalid-feedback">{errors.customBody}</div>
                  )}
                  <div className="form-text">
                    <i className="bi bi-info-circle me-1"></i>
                    You can use HTML tags for formatting. Placeholders like {`{{first_name}}`} will be replaced with actual user data.
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedTemplate && !formData.useCustomContent && (
            <div className="row">
              <div className="col-12">
                <div className="card">
                  <div className="card-header">
                    <h6 className="card-title mb-0">Template Preview</h6>
                  </div>
                  <div className="card-body">
                    <div className="mb-2">
                      <strong>Subject:</strong> {selectedTemplate.subject}
                    </div>
                    <div>
                      <strong>Body:</strong>
                      <div className="border p-3 bg-light mt-1" style={{ whiteSpace: 'pre-wrap' }}>
                        {selectedTemplate.content}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          </div>

          <div className="row mt-4">
            <div className="col-12">
              <div className="d-flex justify-content-end">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Sending...
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send me-2"></i>
                      Send Mailing
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MailingForm;
