export type UserRole = 'waiter' | 'cashier' | 'manager' | 'owner';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  username: string;
  isActive: boolean;
}

export interface RolePermissions {
  tabs: string[];
  features: Record<string, boolean>;
}

export interface CurrentUser {
  role: UserRole;
  name: string;
  permissions: RolePermissions;
}

export const ROLE_PERMISSIONS: Record<UserRole, RolePermissions> = {
  waiter: {
    tabs: ['dashboard', 'orders', 'tables'],
    features: {
      createOrder: true,
      editOrder: true,
      updateOrderStatus: true,
      viewTables: true,
      updateTableStatus: true,
      reserveTables: true,
      printReceipt: true,
      viewMenu: true,
      mobileOrderTaking: true
    }
  },
  cashier: {
    tabs: ['dashboard', 'orders', 'billing', 'cash', 'tables', 'reports'],
    features: {
      createOrder: true,
      editOrder: true,
      viewAllOrders: true,
      cancelOrder: true,
      updateOrderStatus: true,
      orderHistory: true,
      convertOrderToBill: true,
      cashReceiptProcessing: true,
      cardPaymentProcessing: true,
      printReceipt: true,
      applyDiscounts: true,
      splitBills: true,
      billHistory: true,
      cashReportOfSession: true,
      dailyCashSummary: true,
      cashDrawerManagement: true,
      viewTables: true,
      updateTableStatus: true,
      reserveTables: true,
      dailySalesReport: true,
      mobileDashboard: true
    }
  },
  manager: {
    tabs: ['dashboard', 'orders', 'billing', 'cash', 'tables', 'menu', 'reports', 'staff'],
    features: {
      processRefunds: true,
      addExpenseEntry: true,
      viewExpenseReports: true,
      auditCashTransactions: true,
      tableUsageReport: true,
      tablePerformanceAnalytics: true,
      addNewTables: true,
      editTableConfiguration: true,
      tableTurnoverReports: true,
      addMenuItems: true,
      editMenuItems: true,
      managePrices: true,
      manageCategories: true,
      uploadItemImages: true,
      manageVariants: true,
      menuPerformanceAnalytics: true,
      manageSpecialOffers: true,
      weeklySalesReport: true,
      monthlySalesReport: true,
      menuItemPerformance: true,
      staffPerformanceReport: true,
      peakHoursAnalysis: true,
      viewStaffList: true,
      staffAttendance: true,
      performanceTracking: true,
      printerConfiguration: true
    }
  },
  owner: {
    tabs: ['dashboard', 'orders', 'billing', 'cash', 'tables', 'menu', 'reports', 'staff', 'settings'],
    features: {
      deleteMenuItems: true,
      financialAnalytics: true,
      bankReconciliation: true,
      profitLossReport: true,
      businessIntelligenceDashboard: true,
      revenueForecasting: true,
      addNewStaff: true,
      editStaffDetails: true,
      manageUserRoles: true,
      staffPayroll: true,
      restaurantSettings: true,
      paymentGatewaySetup: true,
      securitySettings: true,
      taxConfiguration: true,
      backupRestore: true,
      emailSmsSettings: true,
      themeBranding: true
    }
  }
};
