import { useEffect, useMemo, useState } from 'react';
import { Formik, Field } from 'formik';
import * as Yup from 'yup';
import { customerApi } from '../../../api/invoice.api';
import FormField from '../../../components/FormField';
import Modal from '../../../components/Modal';
import { useNotification } from '../../../components/Notification';
import type { Customer, NewCustomer } from '../../../types/invoice.types';
import './PickerModal.scss';

interface Props {
  onSelect: (customer: Customer) => void;
  onClose: () => void;
}

const schema = Yup.object({
  name: Yup.string().trim().required('Company name is required'),
  taxNo: Yup.string().trim().matches(/^\d{10,11}$/, 'Tax no must be 10-11 digits').required('Tax no is required'),
  email: Yup.string().email('Enter a valid e-mail').required('E-mail is required'),
  phone: Yup.string(),
  address: Yup.string(),
});

const initial: NewCustomer = { name: '', taxNo: '', email: '', phone: '', address: '' };

export default function CustomerModal({ onSelect, onClose }: Props) {
  const { notify } = useNotification();
  const [tab, setTab] = useState<'list' | 'new'>('list');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    customerApi.list()
      .then(setCustomers)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLocaleLowerCase('tr');
    return customers.filter((c) => !s || c.name.toLocaleLowerCase('tr').includes(s) || c.taxNo.includes(s));
  }, [customers, q]);

  const choose = (c: Customer) => { onSelect(c); onClose(); };

  return (
    <Modal title="Select Customer" onClose={onClose}>
      <div className="tabs">
        <button type="button" className={tab === 'list' ? 'active' : ''} onClick={() => setTab('list')}>Select from list</button>
        <button type="button" className={tab === 'new' ? 'active' : ''} onClick={() => setTab('new')}>+ New Customer</button>
      </div>

      {tab === 'list' ? (
        <>
          <input className="input" autoFocus placeholder="Search by name or tax no…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="picker-list">
            {loading && <div className="picker-empty">Loading…</div>}
            {error && <div className="picker-empty" style={{ color: '#dc2626' }}>{error}</div>}
            {!loading && !error && filtered.length === 0 && (
              <div className="picker-empty">
                No customer found. <button type="button" className="btn btn--sm" onClick={() => setTab('new')}>Create new customer</button>
              </div>
            )}
            {filtered.map((c) => (
              <button type="button" key={c.id} className="picker-item" onClick={() => choose(c)}>
                <div>
                  <div className="name">{c.name}</div>
                  <div className="sub">{c.email} · {c.address}</div>
                </div>
                <div className="side">{c.taxNo}</div>
              </button>
            ))}
          </div>
        </>
      ) : (
        <Formik
          initialValues={initial}
          validationSchema={schema}
          onSubmit={async (values, { setSubmitting }) => {
            try {
              const created = await customerApi.create(values);
              notify('Customer created');
              choose(created);
            } catch (e) {
              notify((e as Error).message || 'Failed to save customer', 'error');
              setSubmitting(false);
            }
          }}
        >
          {({ errors, touched, isSubmitting, handleSubmit, handleReset }) => (
            <form
              noValidate
              onReset={handleReset}
              onSubmit={(e) => { e.stopPropagation(); handleSubmit(e); }}
            >
              <div className="form-grid">
                <FormField label="Company Name" className="full" error={touched.name ? errors.name : undefined}>
                  <Field name="name" className={`input ${touched.name && errors.name ? 'input--error' : ''}`} autoFocus />
                </FormField>
                <FormField label="Tax No" error={touched.taxNo ? errors.taxNo : undefined}>
                  <Field name="taxNo" className={`input ${touched.taxNo && errors.taxNo ? 'input--error' : ''}`} />
                </FormField>
                <FormField label="Phone">
                  <Field name="phone" className="input" />
                </FormField>
                <FormField label="E-mail" className="full" error={touched.email ? errors.email : undefined}>
                  <Field name="email" type="email" className={`input ${touched.email && errors.email ? 'input--error' : ''}`} />
                </FormField>
                <FormField label="Address" className="full">
                  <Field name="address" className="input" />
                </FormField>
              </div>
              <div className="form-actions">
                <button type="button" className="btn" onClick={() => setTab('list')}>Back to list</button>
                <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving…' : 'Save & Select'}
                </button>
              </div>
            </form>
          )}
        </Formik>
      )}
    </Modal>
  );
}