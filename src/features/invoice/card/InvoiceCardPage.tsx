import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { invoiceApi } from '../../../api/invoice.api';
import { Status, type InvoiceFormValues } from '../../../types/invoice.types';
import { addDaysISO, nextInvoiceNo, todayISO } from '../../../utils/_project/invoice';
import InvoiceCard from './InvoiceCard';

const blank = async (): Promise<InvoiceFormValues> => {
  const all = await invoiceApi.list();
  const today = todayISO();
  return {
    invoiceNo: nextInvoiceNo(all),
    customerId: 0,
    customerName: '',
    date: today,
    dueDate: addDaysISO(today, 30),
    status: Status.Draft,
    lineItems: [],
  };
};

export default function InvoiceCardPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState<InvoiceFormValues | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setValues(null);
    setError(null);
    const load = id ? invoiceApi.get(Number(id)) : blank();
    load
      .then((v) => alive && setValues(v))
      .catch((e: Error) => alive && setError(e.message || 'Failed to load record'));
    return () => { alive = false; };
  }, [id]);

  if (error) {
    return (
      <div className="page">
        <div className="state-box state-box--error">
          {error} <br /><br />
          <button className="btn" onClick={() => navigate('/invoice')}>Back to list</button>
        </div>
      </div>
    );
  }
  if (!values) return <div className="page"><div className="state-box">Loading…</div></div>;

  return (
    <div className="page">
      <InvoiceCard initialValues={values} />
    </div>
  );
}
