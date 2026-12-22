-- Development seed only — fictional demo data. Never apply to production.

-- Permissions are seeded in 00001_foundation.sql
-- After creating a user via Auth, create company + owner role via the app onboarding flow.

-- Example document sequence defaults (run after a company exists):
-- insert into document_sequences (company_id, doc_type, prefix, next_number)
-- values
--   ('<company-uuid>', 'journal', 'JV', 1),
--   ('<company-uuid>', 'purchase_order', 'PO', 1),
--   ('<company-uuid>', 'goods_receipt', 'GRN', 1),
--   ('<company-uuid>', 'sales_order', 'SO', 1),
--   ('<company-uuid>', 'sales_invoice', 'INV', 1),
--   ('<company-uuid>', 'production_order', 'PRD', 1);
