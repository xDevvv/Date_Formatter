import { useState } from 'react';
import { Header } from './components/common/Header';
import { TextCleanerCard } from './components/TextCleanerCard';
import { DateFormatterCard } from './components/DateFormatterCard';
import { DateTimeFormatterCard } from './components/DateTimeFormatterCard';
import { SupportedFormatsFooter } from './components/common/SupportedFormatsFooter';
import { JoinLinesCard } from "./components/JoinLinesCard";


export default function App() {
  const [toast, setToast] = useState({ message: '', visible: false });

  const showToast = (message: string) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast({ message: '', visible: false }), 3000);
  };

  return (
    <div className="min-h-screen font-sans transition-colors duration-200 bg-slate-950 text-slate-900">
      <div
        role="status"
        className={toast.visible
          ? 'fixed bottom-6 left-6 right-6 z-50 rounded-xl border border-slate-200 bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg sm:left-auto'
          : 'sr-only'}
      >
        {toast.message}
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 md:px-8">
        <Header />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <TextCleanerCard showToast={showToast} />
          <DateTimeFormatterCard showToast={showToast} />
          <JoinLinesCard showToast={showToast} />
          <DateFormatterCard showToast={showToast} />
        </div>
        <SupportedFormatsFooter />
      </div>
    </div>

  );
}
