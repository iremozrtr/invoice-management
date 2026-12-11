import { Form, Formik } from 'formik';
import { useNavigate } from 'react-router-dom';
import { invoiceApi } from '../../../api/invoice.api';
import { useNotification } from '../../../components/Notification';
import type { InvoiceFormValues } from '../../../types/invoice.types';
import Header from './Header';
import LineItems from './LineItems';
import Totals from './Totals';
import { invoiceSchema } from './schema';
import './InvoiceCard.scss';

interface Props {
  initialValues: InvoiceFormValues;
}

export default function InvoiceCard({ initialValues }: Props) {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const isEdit = initialValues.id !== undefined;

  return (
    <Formik<InvoiceFormValues>
      initialValues={initialValues}
      validationSchema={invoiceSchema}
      onSubmit={async (values, { setSubmitting }) => {
        try {
          if (isEdit) await invoiceApi.update(values.id!, values);
          else await invoiceApi.create(values);
          notify(isEdit ? 'Invoice updated' : 'Invoice created');
          navigate('/invoice');
        } catch (e) {
          notify((e as Error).message || 'Save failed', 'error');
          setSubmitting(false);
        }
      }}
    >
      {({ isSubmitting, submitCount, isValid }) => (
        <Form noValidate>
          <div className="page-head">
            <div>
              <h1>{isEdit ? 'Edit Invoice' : 'New Invoice'}</h1>
              <p>{initialValues.invoiceNo}</p>
            </div>
            <div className="actions">
              <button type="button" className="btn" onClick={() => navigate('/invoice')}>Cancel</button>
              <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>

          {submitCount > 0 && !isValid && (
            <div className="root-error" style={{ marginBottom: 20 }}>
              Please check the highlighted fields.
            </div>
          )}

          <Header />
          <LineItems />
          <Totals />
        </Form>
      )}
    </Formik>
  );
}
