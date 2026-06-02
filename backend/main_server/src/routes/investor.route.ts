import express from "express";
import { 
  registerUser,
  loginUser, 
  getActiveStocks, 
  buyStock,
  sellStock, 
  getInvestorHoldings, 
  getInvestorTransactions,
  getTransactionById,
  getBuyTransactions,
  getSellTransactions,
  buyMutualFund,
  sellMutualFund,
  getMFHoldings,
  getMFTransactions,
  getActiveMutualFunds,
} 
from "../controllers/investor.controller";
import authMiddleware from "../middleware/auth.middleware";
import roleMiddleware from "../middleware/role.middleware";
const investor_route = express.Router();

investor_route.post("/register",registerUser);
investor_route.post("/login",loginUser)
investor_route.get(
  "/stocks",
  authMiddleware,
  roleMiddleware("investor"),
  getActiveStocks
);

investor_route.post(
  "/buy-stock",
  authMiddleware,
  roleMiddleware("investor"),
  buyStock
);

investor_route.post(
  "/sell-stock",
  authMiddleware,
  roleMiddleware("investor"),
  sellStock
);

investor_route.get(
  "/holdings",
  authMiddleware,
  roleMiddleware("investor"),
  getInvestorHoldings
);

investor_route.get(
  "/transactions",
  authMiddleware,
  roleMiddleware("investor"),
  getInvestorTransactions
);

investor_route.get(
  "/transaction/:id",
  authMiddleware,
  roleMiddleware("investor"),
  getTransactionById
);

investor_route.get(
  "/buy-transactions",
  authMiddleware,
  roleMiddleware("investor"),
  getBuyTransactions
);

investor_route.get(
  "/sell-transactions",
  authMiddleware,
  roleMiddleware("investor"),
  getSellTransactions
);

//buy mutual fund
investor_route.post(
  "/buy-mf",
  authMiddleware,
  roleMiddleware("investor"),
  buyMutualFund
);

//sell mutual fund
investor_route.post(
  "/sell-mf",
  authMiddleware,
  roleMiddleware("investor"),
  sellMutualFund
);

//get mutual fund holdings
investor_route.get(
  "/mf-holdings",
  authMiddleware,
  roleMiddleware("investor"),
  getMFHoldings
);

//get mutual fund transactions
investor_route.get(
  "/mf-transactions",
  authMiddleware,
  roleMiddleware("investor"),
  getMFTransactions
);

//get active mutual funds
investor_route.get(
  "/active-mutual-funds",
  authMiddleware,
  roleMiddleware("investor"),
  getActiveMutualFunds
);

export default investor_route;
