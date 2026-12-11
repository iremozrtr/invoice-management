import { useState } from 'react';
import { Field, useFormikContext } from 'formik';
import FormField from '../../../components/FormField';
import { STATUS_LABEL, Status, type Customer, type InvoiceFormValues } from '../../../types/invoice.types';
import CustomerModal from '../modal/CustomerModal';

export default function Header() {
  const { values, errors, touched, setFieldValue } = useFormikContext<InvoiceFormValues>();
  const [open, setOpen] = useState(false);

  const selectCustomer = (c: Customer) => {
    setFieldValue('customerId', c.id);
    setFieldValue('customerName', c.name);
  };

  const err = (k: keyof InvoiceFormValues) =>
    touched[k] && typeof errors[k] === 'string' ? (errors[k] as string) : undefined;
  const cls = (k: keyof InvoiceFormValues) => `input ${err(k) ? 'input--error' : ''}`;

  return (
    <section className="card-section">
      <h3>Invoice Details</h3>
      <div className="header-grid">
        <FormField label="Customer" className="span2" error={err('customerId')}>
          <div className="customer-pick">
            <input
              className={cls('customerId')} readOnly
              placeholder="Click to select a customer…"
              value={values.customerName}
              onClick={() => setOpen(true)}
            />
            <button type="button" className="btn" onClick={() => setOpen(true)}>
              {values.customerId ? 'Change' : 'Select Customer'}
            </button>
          </div>
        </FormField>

        <FormField label="Invoice No" error={err('invoiceNo')}>
          <Field name="invoiceNo" className={cls('invoiceNo')} />
        </FormField>

        <FormField label="Status">
          <Field as="select" name="status" className="input">
            {Object.values(Status).map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </Field>
        </FormField>

        <FormField label="Invoice Date" error={err('date')}>
          <Field name="date" type="date" className={cls('date')} />
        </FormField>

        <FormField label="Due Date" error={err('dueDate')}>
          <Field name="dueDate" type="date" className={cls('dueDate')} />
        </FormField>
      </div>

      {open && <CustomerModal onSelect={selectCustomer} onClose={() => setOpen(false)} />}
    </section>
  );
}