import express from "express";
import authMiddleware from "../middleware/auth.middleware";
import roleMiddleware from "../middleware/role.middleware";
import { 
   deactivateUser, 
   activateUser,
   getAllInvestors,
   getInvestorByPan, 
   addStock, 
   getAllStocks, 
   deactivateStock, 
   activateStock, 
   updateStock,
   getStockById,
   searchStock,
   addMutualFund,
   getAllMutualFunds,
   getMutualFundById,
   updateMutualFund,
   deleteMutualFund,
   toggleMutualFundStatus,
   adminGetMFHoldings,
   adminGetStockHoldings,
   adminGetBothHoldings,
   getAllAuditLogs,
   filterAuditLogs,
} from "../controllers/admin.controller";

const admin_route = express.Router();

//deactivate the user
admin_route.patch(
  "/deactivate-user/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deactivateUser
);

//activate the user
admin_route.patch(
  "/activate-user/:id",
  authMiddleware,
  roleMiddleware("admin"),
  activateUser
);

//get all users
admin_route.get(
  "/all-investors",
  authMiddleware,
  roleMiddleware("admin"),
  getAllInvestors
);

//get investor by pan
admin_route.get(
  "/investor/:pan",
  authMiddleware,
  roleMiddleware("admin"),
  getInvestorByPan
);

//add stock
admin_route.post(
  "/add-stock",
  authMiddleware,
  roleMiddleware("admin"),
  addStock
);

//get all stocks
admin_route.get(
  "/stocks",
  authMiddleware,
  roleMiddleware("admin"),
  getAllStocks
);

//deactivate the stock
admin_route.patch(
  "/deactivate-stock/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deactivateStock
);

//activate the stock
admin_route.patch(
  "/activate-stock/:id",
  authMiddleware,
  roleMiddleware("admin"),
  activateStock
);

//update the stock
admin_route.patch(
  "/update-stock/:id",
  authMiddleware,
  roleMiddleware("admin"),
  updateStock
);

//get stock by Id
admin_route.patch(
  "/stock:id",
  authMiddleware,
  roleMiddleware("admin"),
  getStockById
);

//search stock by name
admin_route.get(
  "/search-stock",
  authMiddleware,
  roleMiddleware("admin"),
  searchStock
);

//add mutual fund
admin_route.post(
  "/add-mf",
  authMiddleware,
  roleMiddleware("admin"),
  addMutualFund
);

//get all mutual funds
admin_route.get(
  "/mutual-funds",
  authMiddleware,
  roleMiddleware("admin"),
  getAllMutualFunds
);

//get mutual fund by id
admin_route.get(
  "/mutual-fund/:id",
  authMiddleware,
  roleMiddleware("admin"),
  getMutualFundById
);

//update mutual fund
admin_route.put(
  "/update-mf/:id",
  authMiddleware,
  roleMiddleware("admin"),
  updateMutualFund
);

//delete / deactivate mutual fund
admin_route.delete(
  "/delete-mf/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteMutualFund
);

//toggle activate / deactivate mutual fund
admin_route.patch(
  "/toggle-mf-status/:id",
  authMiddleware,
  roleMiddleware("admin"),
  toggleMutualFundStatus
);

//admin get investor mf holdings by pan
admin_route.get(
  "/holdings/mf/:pan",
  authMiddleware,
  roleMiddleware("admin"),
  adminGetMFHoldings
);

//admin get investor stock holdings by pan
admin_route.get(
  "/holdings/stocks/:pan",
  authMiddleware,
  roleMiddleware("admin"),
  adminGetStockHoldings
);

//admin get complete investor portfolio by pan
admin_route.get(
  "/holdings/both/:pan",
  authMiddleware,
  roleMiddleware("admin"),
  adminGetBothHoldings
);

//admin get all audit logs
admin_route.get(
  "/audit-logs",
  authMiddleware,
  roleMiddleware("admin"),
  getAllAuditLogs
);

//admin filter audit logs
admin_route.get(
  "/audit-logs/filter",
  authMiddleware,
  roleMiddleware("admin"),
  filterAuditLogs
);

export default admin_route;