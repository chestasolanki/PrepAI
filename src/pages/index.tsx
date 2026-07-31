import { useState } from 'react';
import AppShell from '@/components/AppShell';
import DashboardPage from './dashboard/DashboardPage';
import QuestionBankPage from './dashboard/QuestionBankPage';
import PerformancePage from './dashboard/PerformancePage';
import CompaniesPage from './dashboard/CompaniesPage';
import MockInterviewPage from './dashboard/MockInterviewPage';

type Page = 'dashboard' | 'questions' | 'interview' | 'performance' | 'companies';

export default function HomePage() {
  const [activePage, setActivePage] = useState<Page>('dashboard');

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':   return <DashboardPage onNavigate={(page) => setActivePage(page as Page)} />;
      case 'questions':   return <QuestionBankPage />;
      case 'interview':   return <MockInterviewPage />;
      case 'performance': return <PerformancePage />;
      case 'companies':   return <CompaniesPage />;
      default:            return <DashboardPage />;
    }
  };

  return (
    <AppShell activePage={activePage} onNavigate={(page) => setActivePage(page as Page)}>
      {renderPage()}
    </AppShell>
  );
}
