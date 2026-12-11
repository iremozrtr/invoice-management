import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { invoiceApi } from '../../../api/invoice.api';
import ConfirmModal from '../../../components/ConfirmModal';
import { useNotification } from '../../../components/Notification';
import { STATUS_LABEL, STATUS_TONE, Status, type Invoice } from '../../../types/invoice.types';
import { formatCurrency, formatDate, grandTotalOf } from '../../../utils/_project/invoice';
import './InvoiceList.scss';

export default function InvoiceList() {
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [items, setItems] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'' | Status>('');

  const [toDelete, setToDelete] = useState<Invoice | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await invoiceApi.list());
    } catch (e) {
      setError((e as Error).message || 'Failed to load list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr');
    return items.filter((i) =>
      (!status || i.status === status) &&
      (!q || i.invoiceNo.toLocaleLowerCase('tr').includes(q) || i.customerName.toLocaleLowerCase('tr').includes(q)),
    );
  }, [items, search, status]);

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await invoiceApi.remove(toDelete.id);
      setItems((prev) => prev.filter((i) => i.id !== toDelete.id));
      notify('Record deleted');
      setToDelete(null);
    } catch (e) {
      notify((e as Error).message || 'Delete failed', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>Invoices</h1>
          <p>{filtered.length} records</p>
        </div>
        <div className="actions">
          <button className="btn btn--primary" onClick={() => navigate('/invoice/new')}>+ New</button>
        </div>
      </div>

      <div className="filters">
        <input className="input" placeholder="Search by invoice no or customer…"
          value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input" value={status} onChange={(e) => setStatus(e.target.value as '' | Status)}>
          <option value="">All statuses</option>
          {Object.values(Status).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
      </div>

      <div className="table-wrap">
        {loading ? (
          <div className="state-box">Loading…</div>
        ) : error ? (
          <div className="state-box state-box--error">
            {error} <br /><br />
            <button className="btn" onClick={load}>Try again</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="state-box">
            {items.length === 0 ? 'No invoices yet. Create the first one with “+ New”.' : 'No records match the filter.'}
          </div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Invoice No</th><th>Customer</th><th>Date</th><th>Due Date</th>
                <th className="num">Grand Total</th><th>Status</th><th />
              </tr>
            </thead>
            <tbody>
              {filtered.map((i) => (
                <tr key={i.id}>
                  <td><Link className="link" to={`/invoice/${i.id}`}>{i.invoiceNo}</Link></td>
                  <td>{i.customerName}</td>
                  <td>{formatDate(i.date)}</td>
                  <td>{formatDate(i.dueDate)}</td>
                  <td className="num">{formatCurrency(grandTotalOf(i.lineItems))}</td>
                  <td><span className={`badge badge--${STATUS_TONE[i.status]}`}>{STATUS_LABEL[i.status]}</span></td>
                  <td>
                    <div className="row-actions">
                      <button className="btn btn--sm" onClick={() => navigate(`/invoice/${i.id}`)}>Edit</button>
                      <button className="btn btn--sm btn--danger" onClick={() => setToDelete(i)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {toDelete && (
        <ConfirmModal
          message={`Delete invoice “${toDelete.invoiceNo}”?`}
          busy={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
