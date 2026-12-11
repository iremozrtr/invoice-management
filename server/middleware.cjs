module.exports = (req, res, next) => {
  const isWrite = req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH';

  if (isWrite && req.path.startsWith('/invoices')) {
    const items = req.body && req.body.lineItems;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Invoice must contain at least 1 line item.' });
    }
  }

  setTimeout(next, 250);
};
