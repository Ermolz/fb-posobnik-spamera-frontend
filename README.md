# Email Mailing System Frontend

A simple React frontend application for managing email addresses, message templates, and sending bulk emails. This is a learning project built with modern web technologies.

## 🎯 What This Project Does

This application allows you to:
- **Manage Email Addresses** - Add, edit, delete, and search email contacts
- **Create Message Templates** - Design email templates with placeholders
- **Send Bulk Emails** - Send emails to multiple recipients using templates or custom content
- **View Mailing Logs** - Track sent emails, failures, and statistics
- **Monitor System Health** - Check if the backend API is working

## 🛠 Technologies Used

- **React 19** - Frontend framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Bootstrap 5** - CSS styling
- **React Router** - Page navigation
- **TanStack Query** - Data fetching and caching
- **Axios** - HTTP requests

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.tsx      # Main layout with navigation
│   ├── LoadingSpinner.tsx
│   ├── ErrorMessage.tsx
│   ├── SuccessMessage.tsx
│   ├── EmailAddressForm.tsx      # Form for adding/editing emails
│   ├── EmailAddressList.tsx      # Table showing all emails
│   ├── MessageTemplateForm.tsx   # Form for creating templates
│   ├── MessageTemplateList.tsx   # Table showing all templates
│   ├── MessageTemplatePreview.tsx # Preview template with data
│   ├── MailingForm.tsx           # Form for sending emails
│   ├── MailingLogs.tsx           # Table showing email logs
│   └── MailingStats.tsx          # Statistics dashboard
├── pages/              # Main pages
│   ├── Dashboard.tsx   # Home page with overview
│   ├── EmailAddresses.tsx  # Email management page
│   ├── MessageTemplates.tsx # Template management page
│   ├── Mailing.tsx     # Email sending page
│   └── HealthCheck.tsx # System status page
├── services/           # API communication
│   └── api.ts         # All API calls to backend
├── types/             # TypeScript definitions
│   └── index.ts       # Data types and interfaces
├── App.tsx            # Main app component
└── main.tsx           # Entry point
```

## 🚀 How to Run

### Prerequisites
- Node.js 18+ installed
- Backend API running on `http://localhost:3000`

### Setup
1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start development server**
   ```bash
   npm run dev
   ```

3. **Open browser**
   Go to `http://localhost:5173`

## 📋 Features Explained

### 1. Email Address Management
**What it does:** Store and manage email contacts
**How it works:**
- Form validation for email format
- Search and filter by name or email
- Sort by different columns
- Pagination for large lists

**Key components:**
- `EmailAddressForm.tsx` - Add/edit form
- `EmailAddressList.tsx` - Display table
- `EmailAddresses.tsx` - Main page logic

### 2. Message Templates
**What it does:** Create reusable email templates
**How it works:**
- HTML support for rich formatting
- Placeholder system (e.g., `{{first_name}}`)
- Live preview with sample data
- Template search and filtering

**Key components:**
- `MessageTemplateForm.tsx` - Create/edit form
- `MessageTemplateList.tsx` - Display table
- `MessageTemplatePreview.tsx` - Live preview
- `MessageTemplates.tsx` - Main page logic

### 3. Mailing System
**What it does:** Send emails to multiple recipients
**How it works:**
- Three modes: Template, Custom, Template Override
- Select multiple email addresses
- Real-time form validation
- Track sending progress

**Key components:**
- `MailingForm.tsx` - Sending form with all modes
- `MailingLogs.tsx` - Show sending history
- `MailingStats.tsx` - Display statistics
- `Mailing.tsx` - Main page with tabs

### 4. Data Management
**What it does:** Handle all API communication
**How it works:**
- Centralized API service
- Error handling and retries
- Request/response interceptors
- TypeScript interfaces for all data

**Key files:**
- `services/api.ts` - All API calls
- `types/index.ts` - Data type definitions

## 🔧 How It's Built

### State Management
- **React Hooks** - `useState`, `useEffect`, `useMemo` for local state
- **TanStack Query** - Server state, caching, and synchronization
- **Context** - Not used (kept simple with props)

### Data Flow
1. **User Action** → Component event handler
2. **API Call** → `api.ts` service method
3. **Backend Response** → TanStack Query cache
4. **UI Update** → React re-render

### Form Handling
- **Controlled Components** - All inputs controlled by React state
- **Validation** - Client-side validation with error messages
- **Submission** - Form data sent to API via service methods

### Error Handling
- **API Errors** - Caught by Axios interceptors
- **Form Errors** - Displayed inline with fields
- **Network Errors** - Retry mechanism with exponential backoff

### Styling
- **Bootstrap 5** - Pre-built components and utilities
- **Custom CSS** - Minimal custom styling in `style.css`
- **Responsive** - Mobile-first design approach

## 📊 Data Types

### Email Address
```typescript
interface EmailAddress {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  middle_name?: string;
  created_at: string;
  updated_at: string;
}
```

### Message Template
```typescript
interface MessageTemplate {
  id: number;
  name: string;
  subject: string;
  content: string;
  created_at: string;
  updated_at: string;
}
```

### Mailing Log
```typescript
interface MailingLog {
  id: number;
  email_address_id: number;
  template_id?: number;
  subject: string;
  content: string;
  status: 'sent' | 'failed' | 'pending';
  sent_at?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
  emailAddress: EmailAddress;
  template?: { id: number; name: string; };
}
```

## 🔌 API Integration

The app communicates with a backend API through these endpoints:

```typescript
// Health check
GET /api/health

// Email addresses
GET /api/email-addresses
POST /api/email-addresses
PUT /api/email-addresses/:id
DELETE /api/email-addresses/:id

// Message templates
GET /api/message-templates
POST /api/message-templates
PUT /api/message-templates/:id
DELETE /api/message-templates/:id
POST /api/message-templates/:id/placeholders

// Mailing
GET /api/mailing/addresses
GET /api/mailing/templates
POST /api/mailing/send
GET /api/mailing/logs
GET /api/mailing/stats
DELETE /api/mailing/logs/cleanup
```

## 🎨 UI Components

### Layout
- **Navigation Bar** - Fixed top navigation with page links
- **Main Content** - Page content area with proper spacing
- **Modals** - Forms open in modal dialogs

### Forms
- **Validation** - Real-time validation with error messages
- **Loading States** - Spinners during API calls
- **Success Messages** - Green notifications for successful actions

### Tables
- **Pagination** - Handle large datasets
- **Sorting** - Click column headers to sort
- **Filtering** - Search and filter options
- **Actions** - Edit/delete buttons for each row

## 🚀 Build & Deploy

### Development
```bash
npm run dev    # Start dev server
```

### Production
```bash
npm run build  # Create production build
npm run preview # Preview production build
```

The built files go in the `dist/` folder and can be served by any web server.

## 🔧 Configuration

Create `.env` file:
```env
VITE_API_URL=http://localhost:3000/api
```

## 📝 Notes

- This is a learning project, not production-ready
- No authentication or user management
- All data is stored on the backend
- Frontend is purely for UI and API communication
- Designed to be simple and educational

---

**Built for learning React, TypeScript**