import * as Yup from 'yup';
import { Status, VAT_RATES } from '../../../types/invoice.types';

export const invoiceSchema = Yup.object({
  invoiceNo: Yup.string().trim().required('Invoice no is required'),
  customerId: Yup.number().min(1, 'Select a customer').required('Select a customer'),
  customerName: Yup.string().required(),
  date: Yup.string().required('Date is required'),
  dueDate: Yup.string()
    .required('Due date is required')
    .test('after', 'Due date cannot be before invoice date', function (v) {
      return !v || !this.parent.date || v >= this.parent.date;
    }),
  status: Yup.mixed<Status>().oneOf(Object.values(Status)).required(),
  lineItems: Yup.array()
    .of(
      Yup.object({
        productId: Yup.number().min(1, 'Select a product').required('Select a product'),
        productName: Yup.string().required(),
        quantity: Yup.number().typeError('Enter a number').moreThan(0, 'Quantity must be > 0').required('Required'),
        unitPrice: Yup.number().typeError('Enter a number').min(0, 'Cannot be negative').required('Required'),
        vatRate: Yup.number().oneOf([...VAT_RATES]).required(),
      }),
    )
    .min(1, 'The invoice must have at least 1 line item')
    .required(),
});
