import { useEffect, useMemo, useState } from 'react';
import { Formik, Field } from 'formik';
import * as Yup from 'yup';
import { productApi } from '../../../api/invoice.api';
import FormField from '../../../components/FormField';
import Modal from '../../../components/Modal';
import { useNotification } from '../../../components/Notification';
import { VAT_RATES, type NewProduct, type Product } from '../../../types/invoice.types';
import { formatCurrency } from '../../../utils/_project/invoice';
import './PickerModal.scss';

interface Props {
  onSelect: (product: Product) => void;
  onClose: () => void;
}

const schema = Yup.object({
  code: Yup.string().trim().required('Code is required'),
  name: Yup.string().trim().required('Product name is required'),
  price: Yup.number().typeError('Enter a number').min(0, 'Cannot be negative').required('Price is required'),
  vatRate: Yup.number().oneOf([...VAT_RATES]).required(),
});

const initial: NewProduct = { code: '', name: '', price: 0, vatRate: 20 };

export default function ProductModal({ onSelect, onClose }: Props) {
  const { notify } = useNotification();
  const [tab, setTab] = useState<'list' | 'new'>('list');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    productApi.list()
      .then(setProducts)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLocaleLowerCase('tr');
    return products.filter((p) => !s || p.name.toLocaleLowerCase('tr').includes(s) || p.code.toLocaleLowerCase('tr').includes(s));
  }, [products, q]);

  const choose = (p: Product) => { onSelect(p); onClose(); };

  return (
    <Modal title="Select Product" onClose={onClose}>
      <div className="tabs">
        <button type="button" className={tab === 'list' ? 'active' : ''} onClick={() => setTab('list')}>Select from list</button>
        <button type="button" className={tab === 'new' ? 'active' : ''} onClick={() => setTab('new')}>+ New Product</button>
      </div>

      {tab === 'list' ? (
        <>
          <input className="input" autoFocus placeholder="Search by product name or code…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="picker-list">
            {loading && <div className="picker-empty">Loading…</div>}
            {error && <div className="picker-empty" style={{ color: '#dc2626' }}>{error}</div>}
            {!loading && !error && filtered.length === 0 && (
              <div className="picker-empty">
                No product found. <button type="button" className="btn btn--sm" onClick={() => setTab('new')}>Create new product</button>
              </div>
            )}
            {filtered.map((p) => (
              <button type="button" key={p.id} className="picker-item" onClick={() => choose(p)}>
                <div>
                  <div className="name">{p.name}</div>
                  <div className="sub">{p.code} · VAT %{p.vatRate}</div>
                </div>
                <div className="side">{formatCurrency(p.price)}</div>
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
              const created = await productApi.create({
                ...values, price: Number(values.price), vatRate: Number(values.vatRate),
              });
              notify('Product created');
              choose(created);
            } catch (e) {
              notify((e as Error).message || 'Failed to save product', 'error');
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
                <FormField label="Product Code" error={touched.code ? errors.code : undefined}>
                  <Field name="code" className={`input ${touched.code && errors.code ? 'input--error' : ''}`} autoFocus />
                </FormField>
                <FormField label="VAT Rate">
                  <Field as="select" name="vatRate" className="input">
                    {VAT_RATES.map((r) => <option key={r} value={r}>%{r}</option>)}
                  </Field>
                </FormField>
                <FormField label="Product Name" className="full" error={touched.name ? errors.name : undefined}>
                  <Field name="name" className={`input ${touched.name && errors.name ? 'input--error' : ''}`} />
                </FormField>
                <FormField label="Unit Price (₺)" error={touched.price ? errors.price : undefined}>
                  <Field name="price" type="number" min={0} step="0.01" className={`input ${touched.price && errors.price ? 'input--error' : ''}`} />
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