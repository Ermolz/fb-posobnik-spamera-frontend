import React from 'react';
import type {EmailAddress} from '../types';

interface EmailAddressListProps {
  addresses: EmailAddress[];
  onEdit: (address: EmailAddress) => void;
  onDelete: (id: number) => void;
  isLoading?: boolean;
}

const EmailAddressList: React.FC<EmailAddressListProps> = ({
  addresses,
  onEdit,
  onDelete,
  isLoading = false
}) => {
  const addressList = Array.isArray(addresses) ? addresses : [];

  if (addressList.length === 0 && !isLoading) {
    return (
      <div className="card">
        <div className="card-body text-center py-5">
          <i className="bi bi-envelope display-1 text-muted"></i>
          <h5 className="mt-3">No email addresses found</h5>
          <p className="text-muted">Start by adding your first email address.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h5 className="card-title mb-0">
          Email Addresses ({addressList.length})
        </h5>
      </div>

      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Created</th>
                <th style={{width: '120px'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {addressList.map((address) => (
                <tr key={address.id}>
                  <td>
                    <div className="d-flex align-items-center">
                      <i className="bi bi-envelope me-2 text-muted"></i>
                      <span className="fw-medium">{address.email}</span>
                    </div>
                  </td>
                  <td>
                    <div>
                      <div className="fw-medium">
                        {address.first_name} {address.last_name}
                      </div>
                      {address.middle_name && (
                        <small className="text-muted">{address.middle_name}</small>
                      )}
                    </div>
                  </td>
                  <td>
                    <small className="text-muted">
                      {new Date(address.created_at).toLocaleDateString()}
                    </small>
                  </td>
                  <td>
                    <div className="btn-group btn-group-sm" role="group">
                      <button
                        type="button"
                        className="btn btn-outline-primary"
                        onClick={() => onEdit(address)}
                        title="Edit"
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-danger"
                        onClick={() => onDelete(address.id)}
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

export default EmailAddressList;
