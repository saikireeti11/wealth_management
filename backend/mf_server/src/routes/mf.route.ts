// routes/mutualfund.route.js

import express from "express";
import {
  createMutualFund,
  getAllMutualFunds,
  getMutualFundById,
  updateMutualFund,
  deleteMutualFund,
  toggleMutualFundStatus,
  getActiveMutualFunds,
  buyMutualFund,
  sellMutualFund,
  getInvestorHoldings,
  getInvestorTransactions,
  getHoldingsWithNav,
} from "../controllers/mf.controller";
import internalAuthMiddleware from "../middleware/internalAuth.middleware";
const mf_router = express.Router();

//admin create mutual fund
mf_router.post(
  "/internal/create",
  internalAuthMiddleware,
  createMutualFund
);

//get all mutual funds
mf_router.get(
  "/internal/all",
  internalAuthMiddleware,
  getAllMutualFunds
);

//get active mutual funds for investors (MUST be before /:id)
mf_router.get(
  "/internal/active",
  internalAuthMiddleware,
  getActiveMutualFunds
);

//get mutual fund by id
mf_router.get(
  "/internal/:id",
  internalAuthMiddleware,
  getMutualFundById
);

//update mutual fund
mf_router.put(
  "/internal/update/:id",
  internalAuthMiddleware,
  updateMutualFund
);

//delete / deactivate mutual fund
mf_router.delete(
  "/internal/delete/:id",
  internalAuthMiddleware,
  deleteMutualFund
);

//toggle activate / deactivate status
mf_router.patch(
  "/internal/status/:id",
  internalAuthMiddleware,
  toggleMutualFundStatus
);

//get enriched holdings with current NAV and P&L
mf_router.get(
  "/internal/holdings-with-nav/:user_id",
  internalAuthMiddleware,
  getHoldingsWithNav
);

//buy mutual fund
mf_router.post(
  "/internal/buy",
  internalAuthMiddleware,
  buyMutualFund
);

//sell mutual fund
mf_router.post(
  "/internal/sell",
  internalAuthMiddleware,
  sellMutualFund
);

//get investor holdings
mf_router.get(
  "/internal/holdings/:user_id",
  internalAuthMiddleware,
  getInvestorHoldings
);

//get investor transactions
mf_router.get(
  "/internal/transactions/:user_id",
  internalAuthMiddleware,
  getInvestorTransactions
);

export default mf_router;