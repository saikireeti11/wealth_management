import express from "express";
import {
  addStock,
  getAllStocks,
  deactivateStock,
  activateStock,
  updateStock,
  getStockById,
  searchStock,
  getActiveStocks
} from "../controllers/stock.controller";

import internalAuthMiddleware from "../middleware/internalAuth.middleware";

const stock_route = express.Router();

//add stock route
stock_route.post(
  "/internal/add-stock",
  internalAuthMiddleware,
  addStock
);

//get all stocks
stock_route.get(
  "/internal/all-stocks",
  internalAuthMiddleware,
  getAllStocks
);

//deactivate the stock
stock_route.patch(
  "/internal/deactivate-stock/:id",
  internalAuthMiddleware,
  deactivateStock
);

//activate the stock
stock_route.patch(
  "/internal/activate-stock/:id",
  internalAuthMiddleware,
  activateStock
);

//update the stock
stock_route.patch(
  "/internal/update-stock/:id",
  internalAuthMiddleware,
  updateStock
);

//get stock by Id
stock_route.get(
  "/internal/stock/:id",
  internalAuthMiddleware,
  getStockById
)

//search stock by name
stock_route.get(
  "/internal/search-stock",
  internalAuthMiddleware,
  searchStock
);

stock_route.get(
  "/internal/active-stocks",
  internalAuthMiddleware,
  getActiveStocks
);

export default stock_route;
