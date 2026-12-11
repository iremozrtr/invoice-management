# Datasoft · Invoice Management

Master-detail (header + line items) invoice module built with React, TypeScript and Formik.

## Run

```bash
npm install
npm run dev
```

- UI: http://localhost:5173/invoice
- Mock API (json-server): http://localhost:3001 (proxied via `/api`)

Other commands: `npm run build`, `npm run typecheck`

## Features

- **List:** search, status filter, delete confirmation, "Record deleted" notification
- **Card:** single Formik form → Header + LineItems (FieldArray) + Totals
- **Customer modal:** select from list **or** create a new customer → returns to the header via callback
- **Product modal:** on each row select from list **or** create a new product → row updated immutably
- **Derived totals:** line total, subtotal, VAT, grand total (`useMemo`, not kept in state)
- **Yup validation:** at least 1 line, customer/product required, quantity > 0, due date ≥ invoice date
- **Error cases:** empty lines (server 400), API error notification, empty list

## Folder structure

```
server/            db.json + middleware.cjs (mock API)
src/api/           http.ts, invoice.api.ts
src/components/    Modal, ConfirmModal, FormField, Notification
src/features/invoice/
  list/            InvoiceList
  card/            InvoiceCard, Header, LineItems, Totals, schema
  modal/           CustomerModal, ProductModal
src/types/         invoice.types.ts (interface + enum + labels)
src/utils/_project/invoice/   total, vat, format helpers
```
