import { useState } from 'react';
import { FieldArray, Field, getIn, useFormikContext } from 'formik';
import {
  VAT_RATES, type InvoiceFormValues, type InvoiceLine, type Product,
} from '../../../types/invoice.types';
import { formatCurrency, lineTotal } from '../../../utils/_project/invoice';
import ProductModal from '../modal/ProductModal';

const emptyLine: InvoiceLine = {
  productId: 0, productName: '', quantity: 1, unitPrice: 0, vatRate: 20,
};

export default function LineItems() {
  const { values, errors, touched, setFieldValue } = useFormikContext<InvoiceFormValues>();
  const [activeRow, setActiveRow] = useState<number | null>(null);

  const selectProduct = (product: Product) => {
    if (activeRow === null) return;
    const next = values.lineItems.map((l, idx) =>
      idx === activeRow
        ? { ...l, productId: product.id, productName: product.name, unitPrice: product.price, vatRate: product.vatRate }
        : l,
    );
    setFieldValue('lineItems', next);
  };

  const fieldErr = (i: number, key: keyof InvoiceLine) =>
    getIn(touched, `lineItems.${i}.${key}`) ? (getIn(errors, `lineItems.${i}.${key}`) as string | undefined) : undefined;

  const rootError = typeof errors.lineItems === 'string' ? errors.lineItems : undefined;

  return (
    <section className="card-section">
      <h3>Line Items</h3>

      <FieldArray name="lineItems">
        {({ push, remove }) => (
          <>
            <div className="table-wrap">
              <table className="table lines">
                <thead>
                  <tr>
                    <th style={{ width: '34%' }}>Product</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>VAT</th>
                    <th className="num">Line Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {values.lineItems.length === 0 && (
                    <tr><td colSpan={6}><div className="state-box">No line items added yet.</div></td></tr>
                  )}
                  {values.lineItems.map((line, i) => (
                    <tr key={i}>
                      <td>
                        <button
                          type="button"
                          className={`product-btn ${fieldErr(i, 'productId') ? 'product-btn--error' : ''}`}
                          onClick={() => setActiveRow(i)}
                        >
                          {line.productName || 'Select product…'}
                        </button>
                        {fieldErr(i, 'productId') && <div className="cell-error">{fieldErr(i, 'productId')}</div>}
                      </td>
                      <td>
                        <Field name={`lineItems.${i}.quantity`} type="number" min={0} step="any"
                          className={`input ${fieldErr(i, 'quantity') ? 'input--error' : ''}`} />
                        {fieldErr(i, 'quantity') && <div className="cell-error">{fieldErr(i, 'quantity')}</div>}
                      </td>
                      <td>
                        <Field name={`lineItems.${i}.unitPrice`} type="number" min={0} step="0.01"
                          className={`input ${fieldErr(i, 'unitPrice') ? 'input--error' : ''}`} />
                        {fieldErr(i, 'unitPrice') && <div className="cell-error">{fieldErr(i, 'unitPrice')}</div>}
                      </td>
                      <td>
                        <Field as="select" name={`lineItems.${i}.vatRate`} className="input"
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                            setFieldValue(`lineItems.${i}.vatRate`, Number(e.target.value))}>
                          {VAT_RATES.map((r) => <option key={r} value={r}>%{r}</option>)}
                        </Field>
                      </td>
                      <td className="num strong">{formatCurrency(lineTotal(line))}</td>
                      <td>
                        <button type="button" className="btn btn--sm btn--danger" onClick={() => remove(i)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {rootError && <div className="root-error">{rootError}</div>}

            <button type="button" className="btn add-row" onClick={() => push({ ...emptyLine })}>
              + Add row
            </button>
          </>
        )}
      </FieldArray>

      {activeRow !== null && (
        <ProductModal onSelect={selectProduct} onClose={() => setActiveRow(null)} />
      )}
    </section>
  );
}
