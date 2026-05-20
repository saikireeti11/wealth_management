import { Router } from 'express';
import { ROLE_GROUPS, ROLES } from '../constants/roles';
import * as c from '../controllers/platform.controller';
import * as real from '../controllers/realEstate.controller';
import { authenticate } from '../middleware/auth.middleware';
import { readOwnInvestor, verifyRole } from '../middleware/role.middleware';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../validations/validate';

const router = Router();

router.get('/health', asyncHandler(c.health));
router.get('/health/redis', asyncHandler(c.redisHealth));
router.get('/health/database', asyncHandler(c.databaseHealth));
router.get('/health/equity-service', asyncHandler(c.equityHealth));
router.get('/health/mf-service', asyncHandler(c.mfHealth));

router.post('/auth/logout', authenticate, asyncHandler(c.logoutUser));

router.use(authenticate);

router.post('/users', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.createUser));
router.get('/users', verifyRole(...ROLE_GROUPS.ADMIN_OR_AUDIT), asyncHandler(c.getUsers));
router.get('/users/:id', verifyRole(...ROLE_GROUPS.ADMIN_OR_AUDIT), asyncHandler(c.getUserById));
router.patch('/users/:id', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.updateUser));
router.delete('/users/:id', verifyRole(ROLES.SUPER_ADMIN), asyncHandler(c.deleteUser));

router.get('/roles', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.getRoles));
router.post('/roles', verifyRole(ROLES.SUPER_ADMIN), asyncHandler(c.createRole));
router.get('/roles/:id', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.getRoleById));
router.patch('/roles/:id', verifyRole(ROLES.SUPER_ADMIN), asyncHandler(c.updateRole));
router.delete('/roles/:id', verifyRole(ROLES.SUPER_ADMIN), asyncHandler(c.deleteRole));
router.post('/roles/:id/permissions', verifyRole(ROLES.SUPER_ADMIN), asyncHandler(c.assignPermissions));
router.get('/roles/:id/permissions', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.getRolePermissions));
router.get('/permissions', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.getPermissions));

router.post('/investors', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.createInvestor));
router.get('/investors/search', verifyRole(...ROLE_GROUPS.INVESTOR_READ), asyncHandler(c.searchInvestors));
router.get('/investors/inactive', verifyRole(...ROLE_GROUPS.OPERATIONS), asyncHandler(c.getInactiveInvestorList));
router.get('/investors', verifyRole(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RELATIONSHIP_MANAGER, ROLES.AUDITOR, ROLES.COMPLIANCE), asyncHandler(c.getInvestors));
router.get('/investors/:id', verifyRole(...ROLE_GROUPS.INVESTOR_READ), readOwnInvestor('id'), asyncHandler(c.getInvestorById));
router.patch('/investors/:id', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.updateInvestor));
router.delete('/investors/:id', verifyRole(ROLES.SUPER_ADMIN), asyncHandler(c.deleteInvestor));
router.get('/investors/:id/portfolio', verifyRole(...ROLE_GROUPS.INVESTOR_READ), readOwnInvestor('id'), asyncHandler(c.getInvestorPortfolio));
router.get('/investors/:id/asset-allocation', verifyRole(...ROLE_GROUPS.INVESTOR_READ), readOwnInvestor('id'), asyncHandler(c.getInvestorAssetAllocation));
router.get('/investors/:id/net-worth', verifyRole(...ROLE_GROUPS.INVESTOR_READ), readOwnInvestor('id'), asyncHandler(c.getInvestorNetWorth));
router.get('/investors/:id/transactions', verifyRole(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RELATIONSHIP_MANAGER, ROLES.AUDITOR, ROLES.COMPLIANCE), asyncHandler(c.getInvestorTransactions));

router.post('/investor-mappings', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.createInvestorMapping));
router.get('/investor-mappings', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.getInvestorMappings));
router.get('/investor-mappings/:id', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.getInvestorMappingById));
router.patch('/investor-mappings/:id', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.updateInvestorMapping));
router.delete('/investor-mappings/:id', verifyRole(ROLES.SUPER_ADMIN), asyncHandler(c.deleteInvestorMapping));

router.post('/properties', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), validate(real.createPropertySchema), asyncHandler(real.createRealEstate));
router.get('/properties', verifyRole(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RELATIONSHIP_MANAGER, ROLES.AUDITOR, ROLES.COMPLIANCE), asyncHandler(real.listRealEstate));
router.get('/properties/investor/:investorId', verifyRole(...ROLE_GROUPS.PROPERTY_READ), readOwnInvestor('investorId'), asyncHandler(c.getPropertyByInvestor));
router.get('/properties/:id', verifyRole(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RELATIONSHIP_MANAGER, ROLES.AUDITOR, ROLES.COMPLIANCE), validate(real.idParamSchema), asyncHandler(real.getRealEstate));
router.patch('/properties/:id', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), validate(real.updatePropertySchema), asyncHandler(real.updateRealEstate));
router.delete('/properties/:id', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), validate(real.idParamSchema), asyncHandler(real.removeRealEstate));
router.post('/properties/:id/valuations', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), validate(real.createValuationSchema), asyncHandler(real.createValuation));
router.get('/properties/:id/valuations', verifyRole(...ROLE_GROUPS.PROPERTY_READ), validate(real.idParamSchema), asyncHandler(real.getValuations));
router.get('/properties/:id/valuations/:valuationId', verifyRole(...ROLE_GROUPS.PROPERTY_READ), asyncHandler(c.getValuationById));
router.patch('/properties/:id/valuations/:valuationId', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), asyncHandler(c.updateValuation));
router.delete('/properties/:id/valuations/:valuationId', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), asyncHandler(c.deleteValuation));
router.post('/properties/:id/rentals', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), validate(real.createRentalSchema), asyncHandler(real.createRental));
router.get('/properties/:id/rentals', verifyRole(...ROLE_GROUPS.PROPERTY_READ), validate(real.idParamSchema), asyncHandler(real.getRentals));
router.get('/properties/:id/rentals/:rentalId', verifyRole(...ROLE_GROUPS.PROPERTY_READ), asyncHandler(c.getRentalById));
router.patch('/properties/:id/rentals/:rentalId', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), asyncHandler(c.updateRental));
router.delete('/properties/:id/rentals/:rentalId', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), asyncHandler(c.deleteRental));
router.post('/properties/:id/expenses', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), asyncHandler(c.addExpense));
router.get('/properties/:id/expenses', verifyRole(...ROLE_GROUPS.PROPERTY_READ), asyncHandler(c.getExpenses));
router.get('/properties/:id/expenses/:expenseId', verifyRole(...ROLE_GROUPS.PROPERTY_READ), asyncHandler(c.getExpenseById));
router.patch('/properties/:id/expenses/:expenseId', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), asyncHandler(c.updateExpense));
router.delete('/properties/:id/expenses/:expenseId', verifyRole(...ROLE_GROUPS.PROPERTY_WRITE), asyncHandler(c.deleteExpense));

router.get('/dashboard/wealth-summary', verifyRole(...ROLE_GROUPS.INVESTOR_READ), asyncHandler(c.wealthSummary));
router.get('/dashboard/asset-allocation', verifyRole(...ROLE_GROUPS.INVESTOR_READ), asyncHandler(c.assetAllocation));
router.get('/dashboard/top-investors', verifyRole(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RELATIONSHIP_MANAGER), asyncHandler(c.topInvestors));
router.get('/dashboard/rental-income-summary', verifyRole(ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.RELATIONSHIP_MANAGER), asyncHandler(c.rentalIncomeSummary));
router.get('/dashboard/investor-growth', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.investorGrowth));
router.get('/dashboard/portfolio-distribution', verifyRole(...ROLE_GROUPS.INVESTOR_READ), asyncHandler(c.portfolioDistribution));
router.get('/dashboard/monthly-income', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.monthlyIncome));
router.get('/dashboard/operations-summary', verifyRole(...ROLE_GROUPS.OPERATIONS), asyncHandler(c.operationsSummary));

router.get('/portfolio/:unifiedInvestorId/equity', verifyRole(...ROLE_GROUPS.INVESTOR_READ), readOwnInvestor('unifiedInvestorId'), asyncHandler(c.getPortfolioEquity));
router.get('/portfolio/:unifiedInvestorId/mutual-funds', verifyRole(...ROLE_GROUPS.INVESTOR_READ), readOwnInvestor('unifiedInvestorId'), asyncHandler(c.getPortfolioMf));
router.get('/portfolio/:unifiedInvestorId/real-estate', verifyRole(...ROLE_GROUPS.INVESTOR_READ), readOwnInvestor('unifiedInvestorId'), asyncHandler(c.getPortfolioRealEstate));
router.get('/wealth/total', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.wealthTotal));
router.get('/wealth/distribution', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.wealthDistribution));

router.get('/operations/sip-failures', verifyRole(...ROLE_GROUPS.OPERATIONS), asyncHandler(c.operationSipFailures));
router.get('/operations/inactive-investors', verifyRole(...ROLE_GROUPS.OPERATIONS), asyncHandler(c.operationInactiveInvestors));
router.get('/operations/service-health', verifyRole(...ROLE_GROUPS.OPERATIONS), asyncHandler(c.serviceHealth));
router.get('/operations/failed-requests', verifyRole(...ROLE_GROUPS.OPERATIONS), asyncHandler(c.failedRequestList));
router.get('/operations/rate-limit-status', verifyRole(...ROLE_GROUPS.OPERATIONS), asyncHandler(c.rateLimitStatus));
router.get('/operations/retry-queue', verifyRole(...ROLE_GROUPS.OPERATIONS), asyncHandler(c.retryQueue));
router.post('/operations/retry-failed-request/:id', verifyRole(...ROLE_GROUPS.OPERATIONS_WRITE), asyncHandler(c.retryFailedRequest));

router.get('/audit-logs/:id', verifyRole(...ROLE_GROUPS.ADMIN_OR_AUDIT), asyncHandler(c.getAuditById));

router.get('/equity/portfolio/:investorId', asyncHandler(c.equityPortfolio));
router.get('/equity/transactions/:investorId', asyncHandler(c.equityOnlyTransactions));
router.get('/equity/holdings/:investorId', asyncHandler(c.equityOnlyHoldings));
router.post('/equity/token/refresh', asyncHandler(c.equityTokenRefresh));

router.get('/mf/portfolio/:investorId', asyncHandler(c.mfPortfolio));
router.get('/mf/sips/:investorId', asyncHandler(c.mfSipList));
router.get('/mf/nav/:fundId', asyncHandler(c.mfNav));
router.get('/mf/transactions/:investorId', asyncHandler(c.mfTransactionList));
router.post('/mf/hmac/generate', asyncHandler(c.mfHmacGenerate));

router.get('/cache/status', verifyRole(...ROLE_GROUPS.SYSTEM), asyncHandler(c.cacheStatus));
router.delete('/cache/clear', verifyRole(...ROLE_GROUPS.SYSTEM), asyncHandler(c.cacheClear));
router.delete('/cache/portfolio/:investorId', verifyRole(...ROLE_GROUPS.SYSTEM), asyncHandler(c.cachePortfolioClear));

router.get('/admin/stats', verifyRole(...ROLE_GROUPS.SYSTEM), asyncHandler(c.adminStats));
router.get('/admin/activity', verifyRole(...ROLE_GROUPS.SYSTEM), asyncHandler(c.adminActivity));
router.get('/admin/system-metrics', verifyRole(...ROLE_GROUPS.SYSTEM), asyncHandler(c.adminSystemMetrics));

router.get('/notifications', asyncHandler(c.getNotifications));
router.post('/notifications', asyncHandler(c.createNotification));
router.patch('/notifications/:id/read', asyncHandler(c.readNotification));

router.get('/search/investors', asyncHandler(c.searchInvestors));
router.get('/search/properties', asyncHandler(c.searchProperties));
router.get('/search/transactions', asyncHandler(c.searchTransactions));

router.get('/export/investors', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.exportInvestors));
router.get('/export/properties', verifyRole(...ROLE_GROUPS.ADMINS), asyncHandler(c.exportProperties));
router.get('/export/audit-logs', verifyRole(...ROLE_GROUPS.ADMIN_OR_AUDIT), asyncHandler(c.exportAuditLogs));

export default router;
