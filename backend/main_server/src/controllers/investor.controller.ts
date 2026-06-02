import User from "../models/user.model";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"
import {registerSchema,loginSchema } from "../validators/user.validation";
import express from "express";
import AuditLog from "../models/audit.model";
import axios from "axios";
import StockHolding from "../models/stockHolding.model";
import StockTransaction from "../models/stockTransaction.model";
import createInvestorAuditLog from "../utils/auditHelper";
/*==================== REGISTER CONTROLLER ====================*/

const registerUser = async (req, res) => {
  try {

    /*==================== JOI VALIDATION ====================*/

    const { error } = registerSchema.validate(req.body);

    if (error) {

      // AUDIT LOG -> Validation failure during registration
      await AuditLog.create({
        action: "VALIDATION_FAILED",
        description: error.details[0].message,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(400).json({
        message: error.details[0].message,
      });
    }

    const {
      first_name,
      last_name,
      email,
      mbl,
      pan,
      password
    } = req.body;

    /*==================== CHECK EXISTING EMAIL ====================*/

    const existing_email = await User.findOne({
      where: { email }
    });

    if (existing_email) {

      // AUDIT LOG -> Duplicate email registration attempt
      await AuditLog.create({
        user_id: existing_email.id,
        action: "DUPLICATE_EMAIL_REGISTER",
        description: `Registration attempted with existing email ${email}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(400).json({
        message: "email already exists",
      });
    }

    /*==================== CHECK EXISTING MOBILE ====================*/

    const existing_mbl = await User.findOne({
      where: { mbl }
    });

    if (existing_mbl) {

      // AUDIT LOG -> Duplicate mobile registration attempt
      await AuditLog.create({
        user_id: existing_mbl.id,
        action: "DUPLICATE_MOBILE_REGISTER",
        description: `Registration attempted with existing mobile number ${mbl}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(400).json({
        message: "mobile number already existed",
      });
    }

    /*==================== CHECK EXISTING PAN ====================*/

    const existing_pan = await User.findOne({
      where: { pan }
    });

    if (existing_pan) {

      // AUDIT LOG -> Duplicate PAN registration attempt
      await AuditLog.create({
        user_id: existing_pan.id,
        action: "DUPLICATE_PAN_REGISTER",
        description: `Registration attempted with existing PAN ${pan}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(400).json({
        message: "pan is already existed",
      });
    }

    /*==================== HASH PASSWORD ====================*/

    const hashedPassword = await bcrypt.hash(password, 10);

    /*==================== CREATE USER ====================*/

    const new_user = await User.create({
      first_name,
      last_name,
      email,
      mbl,
      pan,
      password: hashedPassword,
    });

    // AUDIT LOG -> Successful registration
    await AuditLog.create({
      user_id: new_user.id,
      action: "REGISTER",
      description: "User registered successfully",
      ip_address: req.ip,
      user_agent: req.headers["user-agent"],
    });

    /*==================== SUCCESS RESPONSE ====================*/

    return res.status(201).json({
      message: "user created successfully",
      user: {
        id: new_user.id,
        first_name: new_user.first_name,
        last_name: new_user.last_name,
        email: new_user.email,
        mbl: new_user.mbl,
        pan: new_user.pan,
      },
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: "internal server error",
    });
  }
};
/*====================LOGIN CONTROLLER====================*/


const loginUser = async (req, res) => {
  try {

    /*==================== JOI VALIDATION ====================*/

    const { error } = loginSchema.validate(req.body);

    if (error) {

      // AUDIT LOG -> Login validation failed
      await AuditLog.create({
        action: "LOGIN_VALIDATION_FAILED",
        description: error.details[0].message,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(400).json({
        message: error.details[0].message,
      });
    }

    const { email, password } = req.body;

    /*==================== CHECK USER ====================*/

    const user = await User.findOne({
      where: { email },
    });

    if (!user) {

      // AUDIT LOG -> User not found
      await AuditLog.create({
        action: "FAILED_LOGIN",
        description: `Failed login attempt for email. user not found ${email}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(400).json({
        message: "user not found",
      });
    }

    /*==================== CHECK ACTIVE STATUS ====================*/

    if (!user.isActive) {

      // AUDIT LOG -> Inactive user login attempt
      await AuditLog.create({
        user_id: user.id,
        action: "INACTIVE_LOGIN_ATTEMPT",
        description: "Inactive user attempted to login",
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(400).json({
        message: "user is inactive",
      });
    }

    /*==================== PASSWORD COMPARISON ====================*/

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {

      // AUDIT LOG -> Invalid password
      await AuditLog.create({
        user_id: user.id,
        action: "FAILED_LOGIN",
        description: "User entered invalid password",
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(400).json({
        message: "invalid credentials",
      });
    }

    /*==================== TOKEN GENERATION ====================*/

    const token = jwt.sign(
      {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        pan: user.pan,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    /*==================== SUCCESSFUL LOGIN AUDIT ====================*/

    await AuditLog.create({
      user_id: user.id,
      action: "LOGIN",
      description: "User logged in successfully",
      ip_address: req.ip,
      user_agent: req.headers["user-agent"],
    });

    // Investor audit log
    await createInvestorAuditLog({
      user_id: user.id,
      action: "LOGIN",
      module: "AUTH",
      description: `User ${user.email} logged in successfully`,
      req,
    });

    /*==================== SUCCESS RESPONSE ====================*/

    return res.status(200).json({
      message: "login successful",
      token,
      user: {
        id: user.id,
        first_name: user.first_name,
        email: user.email,
        role: user.role,
      },
    });

  } catch (error) {

    console.log(error);

    // AUDIT LOG -> Internal server error
    await AuditLog.create({
      action: "LOGIN_SERVER_ERROR",
      description: error.message,
      ip_address: req.ip,
      user_agent: req.headers["user-agent"],
    });

    return res.status(500).json({
      message: "internal server error",
    });
  }
};
/*====================EXPORTS====================*/



const getActiveStocks = async (req, res) => {

  try {

    const response = await axios.get(

      "http://localhost:8001/api/v1/stocks/internal/active-stocks",

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    return res.status(200).json(
      response.data
    );

  } catch (error) {

    console.log(
      error.response?.data || error.message
    );

    if (error.response) {
      return res.status(error.response.status).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message:
        "failed to fetch stocks",
    });
  }
};




const buyStock = async (req, res) => {

  try {

    const {
      stock_id,
      stock_symbol,
      stock_name,
      quantity
    } = req.body;

    /*==================== VALIDATION ====================*/

    if ((!stock_id && !stock_symbol && !stock_name) || !quantity) {

      return res.status(400).json({
        message:
          "stock_id or stock_symbol or stock_name and quantity required",
      });
    }

    if (quantity <= 0) {

      return res.status(400).json({
        message:
          "quantity must be greater than 0",
      });
    }

    /*==================== FETCH STOCK ====================*/

    let stockResponse;

    if (stock_id) {

      stockResponse = await axios.get(

        `http://localhost:8001/api/v1/stocks/internal/stock/${stock_id}`,

        {
          headers: {
            "x-internal-api-key":
              process.env.INTERNAL_API_KEY,
          },
        }
      );

    } else {

      stockResponse = await axios.get(

        "http://localhost:8001/api/v1/stocks/internal/search-stock",

        {
          params: {
            symbol: stock_symbol,
            name: stock_name,
          },

          headers: {
            "x-internal-api-key":
              process.env.INTERNAL_API_KEY,
          },
        }
      );
    }

    const stock = stock_id
      ? stockResponse.data.stock
      : stockResponse.data.stocks[0];

    if (!stock) {
      return res.status(404).json({
        message:
          "stock not found",
      });
    }

    /*==================== STOCK ACTIVE CHECK ====================*/

    if (!stock.isActive) {

      return res.status(400).json({
        message:
          "stock is inactive",
      });
    }

    /*==================== CALCULATE ====================*/

    const totalAmount =
      quantity *
      stock.current_price;

    /*==================== CREATE TRANSACTION ====================*/

    const investor = await User.findByPk(
      req.user.id
    );

    const investorPan =
      req.user.pan || investor?.pan;

    await StockTransaction.create({

      investor_id:
        req.user.id,

      investor_first_name:
        req.user.first_name,

      investor_last_name:
        req.user.last_name,

      investor_email:
        req.user.email,

      stock_id:
        stock.id,

      stock_symbol:
        stock.stock_symbol,

      stock_name:
        stock.stock_name,

      transaction_type:
        "BUY",

      quantity,

      price_per_share:
        stock.current_price,

      total_amount:
        totalAmount,
    });

    /*==================== CHECK HOLDING ====================*/

    let holding =
      await StockHolding.findOne({

        where: {
          investor_id:
            req.user.id,

          stock_id:
            stock.id,
        },
      });

    /*==================== CREATE NEW HOLDING ====================*/

    if (!holding) {

      holding =
        await StockHolding.create({

          investor_id:
            req.user.id,

          investor_first_name:
            req.user.first_name,

          investor_last_name:
            req.user.last_name,

          investor_email:
            req.user.email,

          investor_pan:
            investorPan,

          stock_id:
            stock.id,

          stock_symbol:
            stock.stock_symbol,

          stock_name:
            stock.stock_name,

          quantity,

          average_buy_price:
            stock.current_price,

          invested_amount:
            totalAmount,
        });

    } else {

      /*==================== UPDATE HOLDING ====================*/

      const newQuantity =
        holding.quantity +
        quantity;

      const newInvestedAmount =

        Number(
          holding.invested_amount
        )

        +

        Number(totalAmount);

      const avgPrice =

        newInvestedAmount
        /
        newQuantity;

      holding.quantity =
        newQuantity;

      holding.invested_amount =
        newInvestedAmount;

      holding.average_buy_price =
        avgPrice;

      await holding.save();
    }

    /*==================== INVESTOR AUDIT LOG ====================*/

    await createInvestorAuditLog({
      user_id: req.user.id,
      action: "BUY_STOCK",
      module: "STOCKS",
      description:
        `Bought ${quantity} shares of ${stock.stock_symbol} at ${stock.current_price}`,
      req,
      new_value: {
        stock_id: stock.id,
        stock_symbol:
          stock.stock_symbol,
        quantity,
        price_per_share:
          stock.current_price,
        total_amount:
          totalAmount,
      },
    });

    /*==================== RESPONSE ====================*/

    return res.status(201).json({

      message:
        "stock purchased successfully",

      stock: {

        stock_symbol:
          stock.stock_symbol,

        quantity,

        price:
          stock.current_price,

        totalAmount,
      },
    });

  } catch (error) {

    console.log(
      error.response?.data ||
      error.message
    );

    if (error.response) {
      return res.status(error.response.status).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message:
        "failed to buy stock",
    });
  }
};


 

const sellStock = async (
  req,
  res
) => {

  try {

    const {
      stock_id,
      quantity
    } = req.body;

    /*==================== VALIDATION ====================*/

    if (!stock_id || !quantity) {

      return res.status(400).json({
        message:
          "stock_id and quantity required",
      });
    }

    if (quantity <= 0) {

      return res.status(400).json({
        message:
          "quantity must be greater than 0",
      });
    }

    /*==================== CHECK HOLDING ====================*/

    const holding =
      await StockHolding.findOne({

        where: {

          investor_id:
            req.user.id,

          stock_id,
        },
      });

    if (!holding) {

      return res.status(404).json({
        message:
          "stock holding not found",
      });
    }

    /*==================== CHECK QUANTITY ====================*/

    if (
      quantity >
      holding.quantity
    ) {

      return res.status(400).json({
        message:
          "insufficient stock quantity",
      });
    }

    /*==================== FETCH STOCK ====================*/

    const response = await axios.get(

      `http://localhost:8001/api/v1/stocks/internal/stock/${stock_id}`,

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    const stock =
      response.data.stock;

    /*==================== CALCULATE ====================*/

    const totalAmount =

      quantity *
      stock.current_price;

    /*==================== CREATE TRANSACTION ====================*/

    await StockTransaction.create({

      investor_id:
        req.user.id,

      investor_first_name:
        req.user.first_name,

      investor_last_name:
        req.user.last_name,

      investor_email:
        req.user.email,

      stock_id:
        stock.id,

      stock_symbol:
        stock.stock_symbol,

      stock_name:
        stock.stock_name,

      transaction_type:
        "SELL",

      quantity,

      price_per_share:
        stock.current_price,

      total_amount:
        totalAmount,
    });

    /*==================== UPDATE HOLDING ====================*/

    holding.quantity =

      holding.quantity -
      quantity;

    holding.invested_amount =

      Number(
        holding.average_buy_price
      )

      *

      holding.quantity;

    /*==================== DELETE EMPTY HOLDING ====================*/

    if (holding.quantity === 0) {

      await holding.destroy();

    } else {

      await holding.save();
    }

    /*==================== INVESTOR AUDIT LOG ====================*/

    await createInvestorAuditLog({
      user_id: req.user.id,
      action: "SELL_STOCK",
      module: "STOCKS",
      description:
        `Sold ${quantity} shares of ${stock.stock_symbol} at ${stock.current_price}`,
      req,
      new_value: {
        stock_id: stock.id,
        stock_symbol:
          stock.stock_symbol,
        quantity,
        sell_price:
          stock.current_price,
        total_amount:
          totalAmount,
      },
    });

    /*==================== RESPONSE ====================*/

    return res.status(200).json({

      message:
        "stock sold successfully",

      stock: {

        stock_symbol:
          stock.stock_symbol,

        quantity,

        sell_price:
          stock.current_price,

        totalAmount,
      },
    });

  } catch (error) {

    console.log(
      error.response?.data ||
      error.message
    );

    return res.status(500).json({
      message:
        "failed to sell stock",
    });
  }
};

const getInvestorHoldings =
  async (req, res) => {

  try {

    /*==================== FETCH HOLDINGS ====================*/

    const holdings =
      await StockHolding.findAll({

        where: {
          investor_id:
            req.user.id,
        },

        order: [
          ["createdAt", "DESC"]
        ],
      });

    /*==================== EMPTY HOLDINGS ====================*/

    if (holdings.length === 0) {

      return res.status(404).json({
        message:
          "no holdings found",
      });
    }

    /*==================== CALCULATE TOTAL ====================*/

    let totalInvested = 0;

    holdings.forEach((holding) => {

      totalInvested += Number(
        holding.invested_amount
      );
    });

    /*==================== INVESTOR AUDIT LOG ====================*/

    await createInvestorAuditLog({
      user_id: req.user.id,
      action: "VIEW_STOCK_HOLDINGS",
      module: "STOCKS",
      description:
        `Viewed stock holdings (${holdings.length} holdings)`,
      req,
    });

    /*==================== RESPONSE ====================*/

    return res.status(200).json({

      totalHoldings:
        holdings.length,

      totalInvested,

      holdings,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message:
        "failed to fetch holdings",
    });
  }
};

const getInvestorTransactions =
  async (req, res) => {

  try {

    /*==================== FETCH TRANSACTIONS ====================*/

    const transactions =
      await StockTransaction.findAll({

        where: {

          investor_id:
            req.user.id,
        },

        order: [
          ["createdAt", "DESC"]
        ],
      });

    /*==================== EMPTY TRANSACTIONS ====================*/

    if (
      transactions.length === 0
    ) {

      return res.status(404).json({

        message:
          "no transactions found",
      });
    }

    /*==================== CALCULATE TOTAL ====================*/

    let totalBuyAmount = 0;

    let totalSellAmount = 0;

    transactions.forEach(
      (transaction) => {

      if (
        transaction.transaction_type
        === "BUY"
      ) {

        totalBuyAmount += Number(
          transaction.total_amount
        );

      } else {

        totalSellAmount += Number(
          transaction.total_amount
        );
      }
    });

    /*==================== RESPONSE ====================*/

    return res.status(200).json({

      totalTransactions:
        transactions.length,

      totalBuyAmount,

      totalSellAmount,

      transactions,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      message:
        "failed to fetch transactions",
    });
  }
};


const getTransactionById =
  async (req, res) => {

  try {

    const { id } = req.params;

    /*==================== FIND TRANSACTION ====================*/

    const transaction =
      await StockTransaction.findOne({

        where: {

          id,

          investor_id:
            req.user.id,
        },
      });

    /*==================== NOT FOUND ====================*/

    if (!transaction) {

      return res.status(404).json({

        message:
          "transaction not found",
      });
    }

    /*==================== RESPONSE ====================*/

    return res.status(200).json({

      transaction,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      message:
        "failed to fetch transaction",
    });
  }
};

const getBuyTransactions =
  async (req, res) => {

  try {

    const transactions =
      await StockTransaction.findAll({

        where: {

          investor_id:
            req.user.id,

          transaction_type:
            "BUY",
        },

        order: [
          ["createdAt", "DESC"]
        ],
      });

    if (
      transactions.length === 0
    ) {

      return res.status(404).json({

        message:
          "no buy transactions found",
      });
    }

    let totalBuyAmount = 0;

    transactions.forEach(
      (transaction) => {

      totalBuyAmount += Number(
        transaction.total_amount
      );
    });

    return res.status(200).json({

      totalBuyTransactions:
        transactions.length,

      totalBuyAmount,

      transactions,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      message:
        "failed to fetch buy transactions",
    });
  }
};


const getSellTransactions =
  async (req, res) => {

  try {

    const transactions =
      await StockTransaction.findAll({

        where: {

          investor_id:
            req.user.id,

          transaction_type:
            "SELL",
        },

        order: [
          ["createdAt", "DESC"]
        ],
      });

    if (
      transactions.length === 0
    ) {

      return res.status(404).json({

        message:
          "no sell transactions found",
      });
    }

    let totalSellAmount = 0;

    transactions.forEach(
      (transaction) => {

      totalSellAmount += Number(
        transaction.total_amount
      );
    });

    return res.status(200).json({

      totalSellTransactions:
        transactions.length,

      totalSellAmount,

      transactions,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      message:
        "failed to fetch sell transactions",
    });
  }
};
/*=========================================== MF INVESTOR CONTROLLERS ======================================== */

const buyMutualFund = async (req, res) => {

  try {

    const response = await axios.post(

      "http://localhost:8002/api/v1/mutualfund/internal/buy",

      {
        user_id: req.user.id,
        user_first_name:
          req.user.first_name,
        user_last_name:
          req.user.last_name,
        user_email:
          req.user.email,
        mf_id: req.body.mf_id,
        amount: req.body.amount,
      },

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    /*==================== INVESTOR AUDIT LOG ====================*/

    await createInvestorAuditLog({
      user_id: req.user.id,
      action: "BUY_MUTUAL_FUND",
      module: "MUTUAL_FUNDS",
      description:
        `Invested ${req.body.amount} in MF ID ${req.body.mf_id}`,
      req,
      new_value: {
        mf_id: req.body.mf_id,
        amount: req.body.amount,
      },
    });

    return res.status(201).json(
      response.data
    );

  } catch (error) {

    console.log(
      error.response?.data ||
      error.message
    );

    if (error.response) {

      return res.status(
        error.response.status
      ).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message:
        "failed to buy mutual fund",
    });
  }
};


const sellMutualFund = async (req, res) => {

  try {

    const response = await axios.post(

      "http://localhost:8002/api/v1/mutualfund/internal/sell",

      {
        user_id: req.user.id,
        user_first_name:
          req.user.first_name,
        user_last_name:
          req.user.last_name,
        user_email:
          req.user.email,
        mf_id: req.body.mf_id,
        units: req.body.units,
        amount: req.body.amount,
      },

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    /*==================== INVESTOR AUDIT LOG ====================*/

    await createInvestorAuditLog({
      user_id: req.user.id,
      action: "SELL_MUTUAL_FUND",
      module: "MUTUAL_FUNDS",
      description:
        `Sold MF ID ${req.body.mf_id} - units: ${req.body.units || "N/A"}, amount: ${req.body.amount || "N/A"}`,
      req,
      new_value: {
        mf_id: req.body.mf_id,
        units: req.body.units,
        amount: req.body.amount,
      },
    });

    return res.status(200).json(
      response.data
    );

  } catch (error) {

    console.log(
      error.response?.data ||
      error.message
    );

    if (error.response) {

      return res.status(
        error.response.status
      ).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message:
        "failed to sell mutual fund",
    });
  }
};


const getMFHoldings = async (req, res) => {

  try {

    const response = await axios.get(

      `http://localhost:8002/api/v1/mutualfund/internal/holdings/${req.user.id}`,

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    /*==================== INVESTOR AUDIT LOG ====================*/

    await createInvestorAuditLog({
      user_id: req.user.id,
      action: "VIEW_MF_HOLDINGS",
      module: "MUTUAL_FUNDS",
      description:
        `Viewed MF holdings`,
      req,
    });

    return res.status(200).json(
      response.data
    );

  } catch (error) {

    console.log(
      error.response?.data ||
      error.message
    );

    if (error.response) {

      return res.status(
        error.response.status
      ).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message:
        "failed to fetch mf holdings",
    });
  }
};


const getMFTransactions = async (req, res) => {

  try {

    const response = await axios.get(

      `http://localhost:8002/api/v1/mutualfund/internal/transactions/${req.user.id}`,

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    return res.status(200).json(
      response.data
    );

  } catch (error) {

    console.log(
      error.response?.data ||
      error.message
    );

    if (error.response) {

      return res.status(
        error.response.status
      ).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message:
        "failed to fetch mf transactions",
    });
  }
};


const getActiveMutualFunds = async (req, res) => {

  try {

    const response = await axios.get(

      "http://localhost:8002/api/v1/mutualfund/internal/active",

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    return res.status(200).json(
      response.data
    );

  } catch (error) {

    console.log(
      error.response?.data ||
      error.message
    );

    if (error.response) {

      return res.status(
        error.response.status
      ).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message:
        "failed to fetch active mutual funds",
    });
  }
};


export {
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
};
