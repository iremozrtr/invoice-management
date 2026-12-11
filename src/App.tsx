import { Navigate, Route, Routes } from 'react-router-dom';
import InvoiceList from './features/invoice/list/InvoiceList';
import InvoiceCardPage from './features/invoice/card/InvoiceCardPage';

export default function App() {
  return (
    <>
      <header className="topbar">
        <strong>Datasoft</strong>
        <span>Invoice Management</span>
      </header>
      <Routes>
        <Route path="/" element={<Navigate to="/invoice" replace />} />
        <Route path="/invoice" element={<InvoiceList />} />
        <Route path="/invoice/new" element={<InvoiceCardPage />} />
        <Route path="/invoice/:id" element={<InvoiceCardPage />} />
        <Route path="*" element={<Navigate to="/invoice" replace />} />
      </Routes>
    </>
  );
}
