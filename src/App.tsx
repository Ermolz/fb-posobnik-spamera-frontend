import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import EmailAddresses from './pages/EmailAddresses';
import MessageTemplates from './pages/MessageTemplates';
import Mailing from './pages/Mailing';
import HealthCheck from './pages/HealthCheck';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/email-addresses" element={<EmailAddresses />} />
            <Route path="/templates" element={<MessageTemplates />} />
            <Route path="/mailing" element={<Mailing />} />
            <Route path="/health" element={<HealthCheck />} />
          </Routes>
        </Layout>
      </Router>
    </QueryClientProvider>
  );
};

export default App;
