import { randomUUID } from "crypto";

export type DemoRole = {
  id: string;
  code: string;
  name: string;
};

export type DemoUser = {
  id: string;
  email: string;
  fullName: string;
  password: string;
  roleId: string;
};

export type DemoCompany = {
  id: string;
  legalName: string;
  displayName: string;
  currencyCode: string;
  timezone: string;
  fiscalYearStartMonth: number;
  allowNegativeStock: boolean;
  enabledModules: Record<string, boolean>;
  costingMethod: string;
  email?: string;
  phone?: string;
  address?: string;
};

export type DemoAccount = {
  id: string;
  code: string;
  name: string;
  accountType: "asset" | "liability" | "equity" | "income" | "expense";
  isCashBank: boolean;
  openingBalance: number;
};

export type DemoUnit = { id: string; code: string; name: string };
export type DemoWarehouse = { id: string; code: string; name: string; address?: string };
export type DemoCustomer = {
  id: string;
  code: string;
  name: string;
  phone?: string;
  email?: string;
  creditLimit: number;
};
export type DemoSupplier = {
  id: string;
  code: string;
  name: string;
  phone?: string;
  email?: string;
};
export type DemoItem = {
  id: string;
  sku: string;
  name: string;
  itemType: string;
  unitId: string;
  reorderLevel: number;
  standardCost: number;
  salesPrice: number;
  trackBatch: boolean;
};

export type DemoJournalLine = {
  id: string;
  accountId: string;
  description?: string;
  debit: number;
  credit: number;
};

export type DemoJournal = {
  id: string;
  entryNumber: string;
  entryDate: string;
  status: "draft" | "approved" | "posted" | "reversed";
  memo?: string;
  lines: DemoJournalLine[];
  postedAt?: string;
};

export type DemoVoucher = {
  id: string;
  voucherNumber: string;
  voucherType: "receipt" | "payment";
  voucherDate: string;
  cashBankAccountId: string;
  partyName?: string;
  amount: number;
  status: "draft" | "posted" | "reversed";
  memo?: string;
};

export type DemoPO = {
  id: string;
  poNumber: string;
  supplierId: string;
  orderDate: string;
  status: string;
  totalAmount: number;
  lines: Array<{
    id: string;
    itemId: string;
    unitId: string;
    quantity: number;
    receivedQty: number;
    unitPrice: number;
    lineTotal: number;
  }>;
};

export type DemoGRN = {
  id: string;
  grnNumber: string;
  purchaseOrderId?: string;
  supplierId: string;
  warehouseId: string;
  receiptDate: string;
  status: string;
  lines: Array<{
    id: string;
    itemId: string;
    unitId: string;
    quantity: number;
    unitCost: number;
  }>;
};

export type DemoStockBalance = {
  id: string;
  warehouseId: string;
  itemId: string;
  quantity: number;
  valueAmount: number;
};

export type DemoStockMovement = {
  id: string;
  movementNumber: string;
  movementType: string;
  movementDate: string;
  warehouseId: string;
  itemId: string;
  unitId: string;
  quantity: number;
  unitCost: number;
  memo?: string;
};

export type DemoSO = {
  id: string;
  soNumber: string;
  customerId: string;
  orderDate: string;
  status: string;
  totalAmount: number;
  lines: Array<{
    id: string;
    itemId: string;
    unitId: string;
    quantity: number;
    dispatchedQty: number;
    unitPrice: number;
    lineTotal: number;
  }>;
};

export type DemoSalesInvoice = {
  id: string;
  invoiceNumber: string;
  customerId: string;
  salesOrderId?: string;
  invoiceDate: string;
  status: string;
  totalAmount: number;
};

export type DemoBOM = {
  id: string;
  code: string;
  name: string;
  finishedItemId: string;
  outputQty: number;
  processStage?: string;
  lines: Array<{
    id: string;
    componentItemId: string;
    unitId: string;
    quantity: number;
    scrapPct: number;
  }>;
};

export type DemoProductionOrder = {
  id: string;
  orderNumber: string;
  bomId?: string;
  finishedItemId: string;
  warehouseId: string;
  processStage?: string;
  plannedQty: number;
  completedQty: number;
  scrapQty: number;
  status: string;
};

export type DemoQC = {
  id: string;
  inspectionNumber: string;
  inspectionType: "incoming" | "in_process" | "final";
  inspectionDate: string;
  itemId?: string;
  result: string;
  defectNotes?: string;
};

export type DemoAudit = {
  id: string;
  action: string;
  entityType: string;
  entityId?: string;
  createdAt: string;
  actorName: string;
};

export type DemoStore = {
  company: DemoCompany;
  roles: DemoRole[];
  users: DemoUser[];
  sessionUserId: string | null;
  units: DemoUnit[];
  warehouses: DemoWarehouse[];
  customers: DemoCustomer[];
  suppliers: DemoSupplier[];
  items: DemoItem[];
  accounts: DemoAccount[];
  journals: DemoJournal[];
  vouchers: DemoVoucher[];
  purchaseOrders: DemoPO[];
  goodsReceipts: DemoGRN[];
  stockBalances: DemoStockBalance[];
  stockMovements: DemoStockMovement[];
  salesOrders: DemoSO[];
  salesInvoices: DemoSalesInvoice[];
  boms: DemoBOM[];
  productionOrders: DemoProductionOrder[];
  qualityInspections: DemoQC[];
  auditEvents: DemoAudit[];
  sequences: Record<string, number>;
};

function id() {
  return randomUUID();
}

function buildSeed(): DemoStore {
  const ownerRoleId = id();
  const accountantRoleId = id();
  const kg = id();
  const meter = id();
  const piece = id();
  const whMain = id();
  const yarnItem = id();
  const fabricItem = id();
  const cash = id();
  const bank = id();
  const ar = id();
  const ap = id();
  const sales = id();
  const cogs = id();
  const inventory = id();
  const capital = id();
  const cust = id();
  const supp = id();
  const ownerUser = id();

  return {
    company: {
      id: id(),
      legalName: "Demo Textile Mills (Pvt) Ltd",
      displayName: "Demo Textile Mills",
      currencyCode: "PKR",
      timezone: "Asia/Karachi",
      fiscalYearStartMonth: 7,
      allowNegativeStock: false,
      costingMethod: "weighted_average",
      email: "accounts@demotextile.pk",
      phone: "+92-42-111-000-000",
      address: "Faisalabad, Punjab, Pakistan",
      enabledModules: {
        spinning: false,
        weaving: true,
        knitting: false,
        dyeing: true,
        printing: false,
        finishing: true,
        stitching: false,
      },
    },
    roles: [
      { id: ownerRoleId, code: "owner", name: "Owner" },
      { id: accountantRoleId, code: "accountant", name: "Accountant" },
    ],
    users: [
      {
        id: ownerUser,
        email: "owner@demo.local",
        fullName: "Demo Owner",
        password: "demo1234",
        roleId: ownerRoleId,
      },
    ],
    sessionUserId: null,
    units: [
      { id: kg, code: "KG", name: "Kilogram" },
      { id: meter, code: "M", name: "Meter" },
      { id: piece, code: "PCS", name: "Piece" },
    ],
    warehouses: [{ id: whMain, code: "MAIN", name: "Main Store", address: "Mill gate" }],
    customers: [
      {
        id: cust,
        code: "C-001",
        name: "Lahore Apparel Co",
        phone: "+92-42-0000001",
        email: "buy@lahoreapparel.pk",
        creditLimit: 500000,
      },
    ],
    suppliers: [
      {
        id: supp,
        code: "S-001",
        name: "Karachi Yarn Traders",
        phone: "+92-21-0000001",
        email: "sales@kyt.pk",
      },
    ],
    items: [
      {
        id: yarnItem,
        sku: "YARN-30S",
        name: "Cotton Yarn 30s",
        itemType: "yarn",
        unitId: kg,
        reorderLevel: 500,
        standardCost: 850,
        salesPrice: 0,
        trackBatch: true,
      },
      {
        id: fabricItem,
        sku: "FAB-GREIGE",
        name: "Greige Fabric",
        itemType: "fabric",
        unitId: meter,
        reorderLevel: 1000,
        standardCost: 120,
        salesPrice: 180,
        trackBatch: true,
      },
    ],
    accounts: [
      { id: cash, code: "1000", name: "Cash in Hand", accountType: "asset", isCashBank: true, openingBalance: 250000 },
      { id: bank, code: "1010", name: "Bank - HBL", accountType: "asset", isCashBank: true, openingBalance: 1500000 },
      { id: ar, code: "1100", name: "Accounts Receivable", accountType: "asset", isCashBank: false, openingBalance: 0 },
      { id: inventory, code: "1200", name: "Inventory", accountType: "asset", isCashBank: false, openingBalance: 0 },
      { id: ap, code: "2000", name: "Accounts Payable", accountType: "liability", isCashBank: false, openingBalance: 0 },
      { id: capital, code: "3000", name: "Owner Capital", accountType: "equity", isCashBank: false, openingBalance: 1750000 },
      { id: sales, code: "4000", name: "Sales Revenue", accountType: "income", isCashBank: false, openingBalance: 0 },
      { id: cogs, code: "5000", name: "Cost of Goods Sold", accountType: "expense", isCashBank: false, openingBalance: 0 },
    ],
    journals: [],
    vouchers: [],
    purchaseOrders: [],
    goodsReceipts: [],
    stockBalances: [
      {
        id: id(),
        warehouseId: whMain,
        itemId: yarnItem,
        quantity: 200,
        valueAmount: 170000,
      },
    ],
    stockMovements: [],
    salesOrders: [],
    salesInvoices: [],
    boms: [
      {
        id: id(),
        code: "BOM-FAB-01",
        name: "Greige from yarn",
        finishedItemId: fabricItem,
        outputQty: 100,
        processStage: "weaving",
        lines: [
          {
            id: id(),
            componentItemId: yarnItem,
            unitId: kg,
            quantity: 12,
            scrapPct: 2,
          },
        ],
      },
    ],
    productionOrders: [],
    qualityInspections: [],
    auditEvents: [
      {
        id: id(),
        action: "seed",
        entityType: "company",
        createdAt: new Date().toISOString(),
        actorName: "System",
      },
    ],
    sequences: {
      journal: 1,
      voucher: 1,
      po: 1,
      grn: 1,
      so: 1,
      invoice: 1,
      production: 1,
      qc: 1,
      movement: 1,
    },
  };
}

const globalForDemo = globalThis as unknown as { __textileDemoStore?: DemoStore };

export function getDemoStore(): DemoStore {
  if (!globalForDemo.__textileDemoStore) {
    globalForDemo.__textileDemoStore = buildSeed();
  }
  return globalForDemo.__textileDemoStore;
}

export function resetDemoStore() {
  globalForDemo.__textileDemoStore = buildSeed();
  return globalForDemo.__textileDemoStore;
}

export function nextDocNumber(prefix: string, key: string) {
  const store = getDemoStore();
  const n = store.sequences[key] ?? 1;
  store.sequences[key] = n + 1;
  return `${prefix}-${String(n).padStart(4, "0")}`;
}

export function audit(action: string, entityType: string, entityId?: string) {
  const store = getDemoStore();
  const user = store.users.find((u) => u.id === store.sessionUserId);
  store.auditEvents.unshift({
    id: id(),
    action,
    entityType,
    entityId,
    createdAt: new Date().toISOString(),
    actorName: user?.fullName ?? "System",
  });
}

export function newId() {
  return id();
}
