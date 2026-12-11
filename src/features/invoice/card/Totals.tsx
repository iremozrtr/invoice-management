import { useMemo } from 'react';
import { useFormikContext } from 'formik';
import type { InvoiceFormValues } from '../../../types/invoice.types';
import { formatCurrency, subtotalOf, vatTotalOf } from '../../../utils/_project/invoice';

export default function Totals() {
  const { values } = useFormikContext<InvoiceFormValues>();

  const subtotal = useMemo(() => subtotalOf(values.lineItems), [values.lineItems]);
  const vatTotal = useMemo(() => vatTotalOf(values.lineItems), [values.lineItems]);
  const grandTotal = subtotal + vatTotal;

  return (
    <div className="totals">
      <div><span>Subtotal</span><b>{formatCurrency(subtotal)}</b></div>
      <div><span>VAT Total</span><b>{formatCurrency(vatTotal)}</b></div>
      <div className="grand"><span>Grand Total</span><b>{formatCurrency(grandTotal)}</b></div>
    </div>
  );
}
