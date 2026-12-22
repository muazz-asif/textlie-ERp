"use server";

import { revalidatePath } from "next/cache";
import {
  audit,
  getDemoStore,
  newId,
  nextDocNumber,
  type DemoJournalLine,
} from "@/lib/demo/store";
import { validateJournalLines } from "@/features/finance/journal";
import { canApplyStockMovement, weightedAverageCost } from "@/features/inventory/stock";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };

function revalidateModule(...paths: string[]) {
  paths.forEach((p) => revalidatePath(p));
}

export async function createJournalAction(formData: FormData): Promise<ActionResult> {
  const store = getDemoStore();
  const entryDate = String(formData.get("entryDate") || "");
  const memo = String(formData.get("memo") || "");
  const accountIds = formData.getAll("accountId").map(String);
  const debits = formData.getAll("debit").map((v) => Number(v) || 0);
  const credits = formData.getAll("credit").map((v) => Number(v) || 0);
  const lines = accountIds.map((accountId, i) => ({
    accountId,
    debit: debits[i] ?? 0,
    credit: credits[i] ?? 0,
  }));
  const error = validateJournalLines(lines);
  if (error) return { ok: false, error };
  if (!entryDate) return { ok: false, error: "Entry date is required" };

  const journalLines: DemoJournalLine[] = lines.map((l) => ({
    id: newId(),
    ...l,
  }));

  const journal = {
    id: newId(),
    entryNumber: nextDocNumber("JV", "journal"),
    entryDate,
    status: "draft" as const,
    memo: memo || undefined,
    lines: journalLines,
  };
  store.journals.unshift(journal);
  audit("create", "journal_entry", journal.id);
  revalidateModule("/finance/journals", "/dashboard", "/reports");
  return { ok: true, message: `Draft ${journal.entryNumber} created` };
}

export async function postJournalAction(journalId: string): Promise<ActionResult> {
  const store = getDemoStore();
  const journal = store.journals.find((j) => j.id === journalId);
  if (!journal) return { ok: false, error: "Journal not found" };
  if (journal.status === "posted") return { ok: false, error: "Already posted" };
  const error = validateJournalLines(journal.lines);
  if (error) return { ok: false, error };
  journal.status = "posted";
  journal.postedAt = new Date().toISOString();
  audit("post", "journal_entry", journal.id);
  revalidateModule("/finance/journals", "/finance/statements", "/dashboard", "/reports");
  return { ok: true, message: `${journal.entryNumber} posted` };
}

export async function reverseJournalAction(journalId: string): Promise<ActionResult> {
  const store = getDemoStore();
  const journal = store.journals.find((j) => j.id === journalId);
  if (!journal) return { ok: false, error: "Journal not found" };
  if (journal.status !== "posted") return { ok: false, error: "Only posted journals can be reversed" };

  const reversal = {
    id: newId(),
    entryNumber: nextDocNumber("JV", "journal"),
    entryDate: new Date().toISOString().slice(0, 10),
    status: "posted" as const,
    memo: `Reversal of ${journal.entryNumber}`,
    postedAt: new Date().toISOString(),
    lines: journal.lines.map((l) => ({
      id: newId(),
      accountId: l.accountId,
      description: `Reversal of ${journal.entryNumber}`,
      debit: l.credit,
      credit: l.debit,
    })),
  };
  journal.status = "reversed";
  store.journals.unshift(reversal);
  audit("reverse", "journal_entry", journal.id);
  revalidateModule("/finance/journals", "/finance/statements", "/dashboard");
  return { ok: true, message: `Reversed as ${reversal.entryNumber}` };
}

export async function createMasterRecordAction(
  kind: "customer" | "supplier" | "item" | "warehouse" | "account" | "unit",
  formData: FormData,
): Promise<ActionResult> {
  const store = getDemoStore();
  const code = String(formData.get("code") || "").trim();
  const name = String(formData.get("name") || "").trim();
  if (!code || !name) return { ok: false, error: "Code and name are required" };

  switch (kind) {
    case "customer":
      store.customers.unshift({
        id: newId(),
        code,
        name,
        phone: String(formData.get("phone") || "") || undefined,
        email: String(formData.get("email") || "") || undefined,
        creditLimit: Number(formData.get("creditLimit") || 0),
      });
      break;
    case "supplier":
      store.suppliers.unshift({
        id: newId(),
        code,
        name,
        phone: String(formData.get("phone") || "") || undefined,
        email: String(formData.get("email") || "") || undefined,
      });
      break;
    case "warehouse":
      store.warehouses.unshift({
        id: newId(),
        code,
        name,
        address: String(formData.get("address") || "") || undefined,
      });
      break;
    case "unit":
      store.units.unshift({ id: newId(), code, name });
      break;
    case "account": {
      const accountType = String(formData.get("accountType") || "asset") as
        | "asset"
        | "liability"
        | "equity"
        | "income"
        | "expense";
      store.accounts.unshift({
        id: newId(),
        code,
        name,
        accountType,
        isCashBank: formData.get("isCashBank") === "on",
        openingBalance: Number(formData.get("openingBalance") || 0),
      });
      break;
    }
    case "item": {
      const unitId = String(formData.get("unitId") || store.units[0]?.id || "");
      if (!unitId) return { ok: false, error: "Create a unit first" };
      store.items.unshift({
        id: newId(),
        sku: code,
        name,
        itemType: String(formData.get("itemType") || "raw_material"),
        unitId,
        reorderLevel: Number(formData.get("reorderLevel") || 0),
        standardCost: Number(formData.get("standardCost") || 0),
        salesPrice: Number(formData.get("salesPrice") || 0),
        trackBatch: formData.get("trackBatch") === "on",
      });
      break;
    }
  }

  audit("create", kind);
  revalidateModule(
    "/sales/customers",
    "/procurement/suppliers",
    "/inventory/items",
    "/inventory/warehouses",
    "/finance/accounts",
    "/dashboard",
  );
  return { ok: true, message: `${kind} created` };
}

export async function createPurchaseOrderAction(formData: FormData): Promise<ActionResult> {
  const store = getDemoStore();
  const supplierId = String(formData.get("supplierId") || "");
  const itemId = String(formData.get("itemId") || "");
  const quantity = Number(formData.get("quantity") || 0);
  const unitPrice = Number(formData.get("unitPrice") || 0);
  const item = store.items.find((i) => i.id === itemId);
  if (!supplierId || !item || quantity <= 0) return { ok: false, error: "Supplier, item and quantity required" };

  const po = {
    id: newId(),
    poNumber: nextDocNumber("PO", "po"),
    supplierId,
    orderDate: String(formData.get("orderDate") || new Date().toISOString().slice(0, 10)),
    status: "approved",
    totalAmount: Number((quantity * unitPrice).toFixed(2)),
    lines: [
      {
        id: newId(),
        itemId,
        unitId: item.unitId,
        quantity,
        receivedQty: 0,
        unitPrice,
        lineTotal: Number((quantity * unitPrice).toFixed(2)),
      },
    ],
  };
  store.purchaseOrders.unshift(po);
  audit("create", "purchase_order", po.id);
  revalidateModule("/procurement/purchase-orders", "/dashboard");
  return { ok: true, message: `${po.poNumber} created` };
}

export async function receiveAgainstPOAction(poId: string): Promise<ActionResult> {
  const store = getDemoStore();
  const po = store.purchaseOrders.find((p) => p.id === poId);
  if (!po) return { ok: false, error: "PO not found" };
  const warehouse = store.warehouses[0];
  if (!warehouse) return { ok: false, error: "No warehouse configured" };

  const grn = {
    id: newId(),
    grnNumber: nextDocNumber("GRN", "grn"),
    purchaseOrderId: po.id,
    supplierId: po.supplierId,
    warehouseId: warehouse.id,
    receiptDate: new Date().toISOString().slice(0, 10),
    status: "posted",
    lines: po.lines.map((line) => ({
      id: newId(),
      itemId: line.itemId,
      unitId: line.unitId,
      quantity: line.quantity - line.receivedQty,
      unitCost: line.unitPrice,
    })),
  };

  for (const line of grn.lines) {
    if (line.quantity <= 0) continue;
    let balance = store.stockBalances.find(
      (b) => b.warehouseId === warehouse.id && b.itemId === line.itemId,
    );
    if (!balance) {
      balance = {
        id: newId(),
        warehouseId: warehouse.id,
        itemId: line.itemId,
        quantity: 0,
        valueAmount: 0,
      };
      store.stockBalances.push(balance);
    }
    const avg = weightedAverageCost(balance.quantity, balance.valueAmount, line.quantity, line.unitCost);
    balance.quantity = Number((balance.quantity + line.quantity).toFixed(4));
    balance.valueAmount = Number((balance.quantity * avg).toFixed(2));
    store.stockMovements.unshift({
      id: newId(),
      movementNumber: nextDocNumber("STK", "movement"),
      movementType: "receipt",
      movementDate: grn.receiptDate,
      warehouseId: warehouse.id,
      itemId: line.itemId,
      unitId: line.unitId,
      quantity: line.quantity,
      unitCost: line.unitCost,
      memo: `GRN ${grn.grnNumber}`,
    });
    const poLine = po.lines.find((l) => l.itemId === line.itemId);
    if (poLine) poLine.receivedQty = Number((poLine.receivedQty + line.quantity).toFixed(4));
  }

  po.status = "received";
  store.goodsReceipts.unshift(grn);
  audit("receive", "goods_receipt", grn.id);
  revalidateModule(
    "/procurement/purchase-orders",
    "/procurement/goods-receipts",
    "/inventory/stock",
    "/dashboard",
    "/reports",
  );
  return { ok: true, message: `${grn.grnNumber} posted into stock` };
}

export async function createSalesOrderAction(formData: FormData): Promise<ActionResult> {
  const store = getDemoStore();
  const customerId = String(formData.get("customerId") || "");
  const itemId = String(formData.get("itemId") || "");
  const quantity = Number(formData.get("quantity") || 0);
  const unitPrice = Number(formData.get("unitPrice") || 0);
  const item = store.items.find((i) => i.id === itemId);
  if (!customerId || !item || quantity <= 0) return { ok: false, error: "Customer, item and quantity required" };

  const so = {
    id: newId(),
    soNumber: nextDocNumber("SO", "so"),
    customerId,
    orderDate: String(formData.get("orderDate") || new Date().toISOString().slice(0, 10)),
    status: "confirmed",
    totalAmount: Number((quantity * unitPrice).toFixed(2)),
    lines: [
      {
        id: newId(),
        itemId,
        unitId: item.unitId,
        quantity,
        dispatchedQty: 0,
        unitPrice,
        lineTotal: Number((quantity * unitPrice).toFixed(2)),
      },
    ],
  };
  store.salesOrders.unshift(so);
  audit("create", "sales_order", so.id);
  revalidateModule("/sales/orders", "/dashboard");
  return { ok: true, message: `${so.soNumber} created` };
}

export async function dispatchAndInvoiceAction(soId: string): Promise<ActionResult> {
  const store = getDemoStore();
  const so = store.salesOrders.find((s) => s.id === soId);
  if (!so) return { ok: false, error: "Sales order not found" };
  const warehouse = store.warehouses[0];
  if (!warehouse) return { ok: false, error: "No warehouse" };

  for (const line of so.lines) {
    const remaining = line.quantity - line.dispatchedQty;
    if (remaining <= 0) continue;
    const balance = store.stockBalances.find(
      (b) => b.warehouseId === warehouse.id && b.itemId === line.itemId,
    );
    const currentQty = balance?.quantity ?? 0;
    const check = canApplyStockMovement({
      allowNegative: store.company.allowNegativeStock,
      currentQty,
      deltaQty: -remaining,
    });
    if (!check.ok) return { ok: false, error: check.error };
    const unitCost = balance && balance.quantity > 0 ? balance.valueAmount / balance.quantity : 0;
    if (balance) {
      balance.quantity = check.nextQty;
      balance.valueAmount = Number((balance.quantity * unitCost).toFixed(2));
    }
    store.stockMovements.unshift({
      id: newId(),
      movementNumber: nextDocNumber("STK", "movement"),
      movementType: "sales_out",
      movementDate: new Date().toISOString().slice(0, 10),
      warehouseId: warehouse.id,
      itemId: line.itemId,
      unitId: line.unitId,
      quantity: -remaining,
      unitCost,
      memo: `Dispatch ${so.soNumber}`,
    });
    line.dispatchedQty = line.quantity;
  }

  const invoice = {
    id: newId(),
    invoiceNumber: nextDocNumber("INV", "invoice"),
    customerId: so.customerId,
    salesOrderId: so.id,
    invoiceDate: new Date().toISOString().slice(0, 10),
    status: "posted",
    totalAmount: so.totalAmount,
  };
  store.salesInvoices.unshift(invoice);
  so.status = "invoiced";
  audit("dispatch_invoice", "sales_invoice", invoice.id);
  revalidateModule("/sales/orders", "/sales/invoices", "/inventory/stock", "/dashboard", "/reports");
  return { ok: true, message: `Dispatched and invoiced as ${invoice.invoiceNumber}` };
}

export async function createProductionOrderAction(formData: FormData): Promise<ActionResult> {
  const store = getDemoStore();
  const bomId = String(formData.get("bomId") || "");
  const plannedQty = Number(formData.get("plannedQty") || 0);
  const bom = store.boms.find((b) => b.id === bomId);
  const warehouse = store.warehouses[0];
  if (!bom || !warehouse || plannedQty <= 0) return { ok: false, error: "BOM and planned qty required" };

  const order = {
    id: newId(),
    orderNumber: nextDocNumber("PRD", "production"),
    bomId: bom.id,
    finishedItemId: bom.finishedItemId,
    warehouseId: warehouse.id,
    processStage: bom.processStage,
    plannedQty,
    completedQty: 0,
    scrapQty: 0,
    status: "released",
  };
  store.productionOrders.unshift(order);
  audit("create", "production_order", order.id);
  revalidateModule("/production/orders", "/dashboard");
  return { ok: true, message: `${order.orderNumber} released` };
}

export async function completeProductionAction(orderId: string): Promise<ActionResult> {
  const store = getDemoStore();
  const order = store.productionOrders.find((o) => o.id === orderId);
  if (!order) return { ok: false, error: "Order not found" };
  const bom = store.boms.find((b) => b.id === order.bomId);
  if (!bom) return { ok: false, error: "BOM missing" };

  const factor = order.plannedQty / bom.outputQty;
  for (const line of bom.lines) {
    const need = Number((line.quantity * factor * (1 + line.scrapPct / 100)).toFixed(4));
    const balance = store.stockBalances.find(
      (b) => b.warehouseId === order.warehouseId && b.itemId === line.componentItemId,
    );
    const currentQty = balance?.quantity ?? 0;
    const check = canApplyStockMovement({
      allowNegative: store.company.allowNegativeStock,
      currentQty,
      deltaQty: -need,
    });
    if (!check.ok) return { ok: false, error: `Material short: ${check.error}` };
    const unitCost = balance && balance.quantity > 0 ? balance.valueAmount / balance.quantity : 0;
    if (balance) {
      balance.quantity = check.nextQty;
      balance.valueAmount = Number((balance.quantity * unitCost).toFixed(2));
    }
    store.stockMovements.unshift({
      id: newId(),
      movementNumber: nextDocNumber("STK", "movement"),
      movementType: "production_out",
      movementDate: new Date().toISOString().slice(0, 10),
      warehouseId: order.warehouseId,
      itemId: line.componentItemId,
      unitId: line.unitId,
      quantity: -need,
      unitCost,
      memo: `Consume ${order.orderNumber}`,
    });
  }

  const finished = store.items.find((i) => i.id === order.finishedItemId);
  let outBalance = store.stockBalances.find(
    (b) => b.warehouseId === order.warehouseId && b.itemId === order.finishedItemId,
  );
  if (!outBalance) {
    outBalance = {
      id: newId(),
      warehouseId: order.warehouseId,
      itemId: order.finishedItemId,
      quantity: 0,
      valueAmount: 0,
    };
    store.stockBalances.push(outBalance);
  }
  const unitCost = finished?.standardCost ?? 0;
  outBalance.quantity = Number((outBalance.quantity + order.plannedQty).toFixed(4));
  outBalance.valueAmount = Number((outBalance.valueAmount + order.plannedQty * unitCost).toFixed(2));
  store.stockMovements.unshift({
    id: newId(),
    movementNumber: nextDocNumber("STK", "movement"),
    movementType: "production_in",
    movementDate: new Date().toISOString().slice(0, 10),
    warehouseId: order.warehouseId,
    itemId: order.finishedItemId,
    unitId: finished?.unitId ?? store.units[0].id,
    quantity: order.plannedQty,
    unitCost,
    memo: `Output ${order.orderNumber}`,
  });

  order.completedQty = order.plannedQty;
  order.status = "completed";
  audit("complete", "production_order", order.id);
  revalidateModule("/production/orders", "/inventory/stock", "/dashboard", "/reports");
  return { ok: true, message: `${order.orderNumber} completed` };
}

export async function createQualityInspectionAction(formData: FormData): Promise<ActionResult> {
  const store = getDemoStore();
  const inspection = {
    id: newId(),
    inspectionNumber: nextDocNumber("QC", "qc"),
    inspectionType: String(formData.get("inspectionType") || "incoming") as
      | "incoming"
      | "in_process"
      | "final",
    inspectionDate: String(formData.get("inspectionDate") || new Date().toISOString().slice(0, 10)),
    itemId: String(formData.get("itemId") || "") || undefined,
    result: String(formData.get("result") || "pending"),
    defectNotes: String(formData.get("defectNotes") || "") || undefined,
  };
  store.qualityInspections.unshift(inspection);
  audit("create", "quality_inspection", inspection.id);
  revalidateModule("/quality/inspections", "/dashboard");
  return { ok: true, message: `${inspection.inspectionNumber} recorded` };
}

export async function updateCompanySettingsAction(formData: FormData): Promise<ActionResult> {
  const store = getDemoStore();
  store.company.legalName = String(formData.get("legalName") || store.company.legalName);
  store.company.displayName = String(formData.get("displayName") || store.company.displayName);
  store.company.phone = String(formData.get("phone") || "") || undefined;
  store.company.email = String(formData.get("email") || "") || undefined;
  store.company.address = String(formData.get("address") || "") || undefined;
  store.company.allowNegativeStock = formData.get("allowNegativeStock") === "on";
  store.company.costingMethod = String(formData.get("costingMethod") || store.company.costingMethod);
  for (const key of Object.keys(store.company.enabledModules)) {
    store.company.enabledModules[key] = formData.get(`module_${key}`) === "on";
  }
  audit("update", "company", store.company.id);
  revalidateModule("/settings/company", "/dashboard");
  return { ok: true, message: "Company settings saved" };
}

export async function createVoucherAction(formData: FormData): Promise<ActionResult> {
  const store = getDemoStore();
  const amount = Number(formData.get("amount") || 0);
  const cashBankAccountId = String(formData.get("cashBankAccountId") || "");
  if (amount <= 0 || !cashBankAccountId) return { ok: false, error: "Amount and cash/bank account required" };
  const voucher = {
    id: newId(),
    voucherNumber: nextDocNumber("PV", "voucher"),
    voucherType: String(formData.get("voucherType") || "receipt") as "receipt" | "payment",
    voucherDate: String(formData.get("voucherDate") || new Date().toISOString().slice(0, 10)),
    cashBankAccountId,
    partyName: String(formData.get("partyName") || "") || undefined,
    amount,
    status: "posted" as const,
    memo: String(formData.get("memo") || "") || undefined,
  };
  store.vouchers.unshift(voucher);
  audit("create", "payment_voucher", voucher.id);
  revalidateModule("/finance/vouchers", "/dashboard", "/reports");
  return { ok: true, message: `${voucher.voucherNumber} posted` };
}
