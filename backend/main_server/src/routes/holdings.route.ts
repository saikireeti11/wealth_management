import express from "express";
import authMiddleware from "../middleware/auth.middleware";
import roleMiddleware from "../middleware/role.middleware";
import {
  getMFHoldingsWithPL,
  getStockHoldingsWithPL,
  getBothHoldings,
} from "../controllers/holdings.controller";

const holdings_route = express.Router();

//get mutual fund holdings with current NAV and P&L
holdings_route.get(
  "/mf",
  authMiddleware,
  roleMiddleware("investor"),
  getMFHoldingsWithPL
);

//get stock holdings with current market price and P&L
holdings_route.get(
  "/stocks",
  authMiddleware,
  roleMiddleware("investor"),
  getStockHoldingsWithPL
);

//get both stock and mutual fund holdings in one response
holdings_route.get(
  "/both",
  authMiddleware,
  roleMiddleware("investor"),
  getBothHoldings
);

export default holdings_route;
