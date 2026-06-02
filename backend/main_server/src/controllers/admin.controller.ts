import User from "../models/user.model";
import AuditLog from "../models/audit.model";
import InvestorAuditLog from "../models/investorAuditLog.model";
import StockHolding from "../models/stockHolding.model";
import axios from "axios";
import StockAuditLog from "../models/stockAudit.model";
import { Model,  Op } from "sequelize";
const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);

    if (!user) {
      await AuditLog.create({
        user_id: req.user.id,
        action: "USER_NOT_FOUND",
        description: `Deactivate failed for user ${id}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(404).json({
        message: "user not found",
      });
    }

    if (user.role !== "investor") {
      await AuditLog.create({
        user_id: req.user.id,
        action: "DEACTIVATE_ADMIN_DENIED",
        description: `Admin attempted to deactivate non-investor user ${user.email}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(403).json({
        message: "admin does not have access to deactivate this user",
      });
    }

    if (!user.isActive) {
      await AuditLog.create({
        user_id: req.user.id,
        action: "USER_ALREADY_DEACTIVATED",
        description: `Admin attempted to deactivate already inactive user ${user.email}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(200).json({
        message: "user already deactivated",
      });
    }

    user.isActive = false;
    await user.save();

    await AuditLog.create({
      user_id: req.user.id,
      action: "USER_DEACTIVATED",
      description: `Admin deactivated user ${user.email}`,
      ip_address: req.ip,
      user_agent: req.headers["user-agent"],
    });

    return res.status(200).json({
      message: "user deactivated successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "internal server error",
    });
  }
};

const activateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);

    if (!user) {
      await AuditLog.create({
        user_id: req.user.id,
        action: "USER_NOT_FOUND",
        description: `Activation failed for user ${id}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(404).json({
        message: "user not found",
      });
    }

    if (user.role !== "investor") {
      await AuditLog.create({
        user_id: req.user.id,
        action: "ACTIVATE_ADMIN_DENIED",
        description: `Admin attempted to activate non-investor user ${user.email}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(403).json({
        message: "admin does not have access to activate this user",
      });
    }

    if (user.isActive) {
      await AuditLog.create({
        user_id: req.user.id,
        action: "USER_ALREADY_ACTIVATED",
        description: `Admin attempted to activate already active user ${user.email}`,
        ip_address: req.ip,
        user_agent: req.headers["user-agent"],
      });

      return res.status(200).json({
        message: "user already activated",
      });
    }

    user.isActive = true;
    await user.save();

    await AuditLog.create({
      user_id: req.user.id,
      action: "USER_ACTIVATED",
      description: `Admin activated user ${user.email}`,
      ip_address: req.ip,
      user_agent: req.headers["user-agent"],
    });

    return res.status(200).json({
      message: "user activated successfully",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "internal server error",
    });
  }
};



/*==================== GET ALL INVESTORS ====================*/

const getAllInvestors = async (req, res) => {

  try {

    /*==================== FETCH INVESTORS ====================*/

    const investors = await User.findAll({
      where: {
        role: "investor",
      },

      attributes: {
        exclude: ["password"],
      },
    });

    /*==================== AUDIT LOG ====================*/

    await AuditLog.create({
      user_id: req.user.id,
      action: "VIEW_ALL_INVESTORS",
      description: "Admin viewed all investors",
      req,
    });

    /*==================== RESPONSE ====================*/

    return res.status(200).json({
      totalInvestors: investors.length,
      investors,
    });

  } catch (error) {

    console.log(error);

    /*==================== ERROR AUDIT ====================*/

    await AuditLog.create({
      user_id: req.user?.id,
      action: "VIEW_INVESTORS_ERROR",
      description: error.message,
      req,
    });

    return res.status(500).json({
      message: "internal server error",
    });
  }
};

/*==================== GET INVESTOR BY PAN ====================*/

const getInvestorByPan = async (req, res) => {

  try {

    const { pan } = req.params;

    /*==================== FIND USER ====================*/

    const user = await User.findOne({
      where: { pan },

      attributes: {
        exclude: ["password"],
      },
    });

    /*==================== USER NOT FOUND ====================*/

    if (!user) {

      await AuditLog.create({
        user_id: req.user.id,
        action: "USER_NOT_FOUND",
        description: `PAN lookup failed for ${pan}`,
        req,
      });

      return res.status(404).json({
        message: "user not found",
      });
    }

    /*==================== ADMIN ACCESS BLOCK ====================*/

    if (user.role === "admin") {

      await AuditLog.create({
        user_id: req.user.id,
        action: "ADMIN_LOOKUP_BLOCKED",
        description: `Attempted investor lookup for admin PAN ${pan}`,
        req,
      });

      return res.status(403).json({
        message: "admin cannot be accessed here",
      });
    }

    /*==================== SUCCESS AUDIT ====================*/

    await AuditLog.create({
      user_id: req.user.id,
      action: "INVESTOR_VIEWED",
      description: `Admin viewed investor ${user.email}`,
      req,
    });

    /*==================== RESPONSE ====================*/

    return res.status(200).json({
      investor: user,
    });

  } catch (error) {

    console.log(error);

    /*==================== ERROR AUDIT ====================*/

    await AuditLog.create({
      user_id: req.user?.id,
      action: "INVESTOR_LOOKUP_ERROR",
      description: error.message,
      req,
    });

    return res.status(500).json({
      message: "internal server error",
    });
  }
};


const addStock = async (req, res) => {

  try {

    const response = await axios.post(

      "http://localhost:8001/api/v1/stocks/internal/add-stock",

      {
        ...req.body,
        created_by: req.user.id,
      },

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    /*==================== STOCK AUDIT LOG ====================*/

    await StockAuditLog.create({

      admin_id: req.user.id,

      admin_first_name:
        req.user.first_name || req.user.firstName || "Unknown",

      admin_last_name:
        req.user.last_name || req.user.lastName || "Unknown",

      admin_email:
        req.user.email,

      stock_id:
        response.data.stock.id,

      stock_symbol:
        response.data.stock.stock_symbol,

      action: "STOCK_CREATED",

      description:
        `Admin added stock ${response.data.stock.stock_symbol}`,

      new_value:
        response.data.stock,

      ip_address: req.ip,

      user_agent:
        req.headers["user-agent"],
    });

    /*==================== RESPONSE ====================*/

    return res.status(201).json(
      response.data
    );

  } catch (error) {

  console.log(
    error.response?.data || error.message
  );

  /*==================== FAILURE AUDIT LOG ====================*/

  try {
    await StockAuditLog.create({

      admin_id: req.user.id,

      admin_first_name:
        req.user.first_name || req.user.firstName || "Unknown",

      admin_last_name:
        req.user.last_name || req.user.lastName || "Unknown",

      admin_email:
        req.user.email,

      stock_id: null,

      stock_symbol:
        req.body.stock_symbol,

      action: "STOCK_CREATE_FAILED",

      description:
        `Failed to create stock ${req.body.stock_symbol}`,

      new_value: req.body,

      ip_address: req.ip,

      user_agent:
        req.headers["user-agent"],
    });
  } catch (auditError) {
    console.log(auditError);
  }

  /*==================== ERROR RESPONSE ====================*/

  if (error.response) {

    return res.status(
      error.response.status
    ).json(
      error.response.data
    );
  }

  return res.status(500).json({
    message: "failed to add stock",
  });
}
};

const getAllStocks = async (req, res) => {

  try {

    const response = await axios.get(

      "http://localhost:8001/api/v1/stocks/internal/all-stocks",

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    /*==================== SUCCESS AUDIT LOG ====================*/

    try {
      await StockAuditLog.create({

        admin_id: req.user.id,

        admin_first_name:
          req.user.first_name || req.user.firstName || "Unknown",

        admin_last_name:
          req.user.last_name || req.user.lastName || "Unknown",

        admin_email:
          req.user.email,

        stock_id: 0,

        stock_symbol: "ALL",

        action: "GET_ALL_STOCKS",

        description:
          "Admin fetched all stocks",

        new_value: {
          totalStocks:
            response.data.totalStocks
        },

        ip_address: req.ip,

        user_agent:
          req.headers["user-agent"],
      });
    } catch (auditError) {
      console.log(auditError);
    }

    /*==================== RESPONSE ====================*/

    return res.status(200).json(
      response.data
    );

  } catch (error) {

    console.log(
      error.response?.data || error.message
    );

    /*==================== FAILURE AUDIT LOG ====================*/

    try {
      await StockAuditLog.create({

        admin_id: req.user.id,

        admin_first_name:
          req.user.first_name || req.user.firstName || "Unknown",

        admin_last_name:
          req.user.last_name || req.user.lastName || "Unknown",

        admin_email:
          req.user.email,

        stock_id: 0,

        stock_symbol: "ALL",

        action: "GET_ALL_STOCKS_FAILED",

        description:
          "Failed to fetch all stocks",

        error_message:
          error.response?.data?.message ||
          error.message,

        ip_address: req.ip,

        user_agent:
          req.headers["user-agent"],
      });
    } catch (auditError) {
      console.log(auditError);
    }

    if (error.response) {
      return res.status(error.response.status).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message: "failed to get stocks",
    });
  }
};


const deactivateStock = async (req, res) => {

  try {

    const { id } = req.params;

    const response = await axios.patch(
      `http://localhost:8001/api/v1/stocks/internal/deactivate-stock/${id}`,

      {},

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

    console.log(error.response?.data || error.message);

    if (error.response) {
      return res.status(error.response.status).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message: "failed to deactivate stock",
    });
  }
};


const activateStock = async(req,res)=>
{
  try {
    const {id} = req.params;

    const response = await axios.patch(
      `http://localhost:8001/api/v1/stocks/internal/activate-stock/${id}`,
      {},
      {
        headers:{
          "x-internal-api-key":process.env.INTERNAL_API_KEY,
        },
      }
    );
     return res.status(200).json(
      response.data
    );
    
  } catch (error) {
    console.log(error.response?.data || error.message);

    if (error.response) {
      return res.status(error.response.status).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message: "failed to activate stock",
    });
  }
};


const updateStock = async (req,res) =>
{
  try {

    const {id} = req.params;

    const response = await axios.patch(
      `http://localhost:8001/api/v1/stocks/internal/update-stock/${id}`,
      req.body,
      {
        headers:
        {
          "x-internal-api-key":process.env.INTERNAL_API_KEY,
        },
      }
    );
    return res.status(200).json(
      response.data
    );
  } catch (error) {
    console.log(error.response?.data || error.message);

    if (error.response) {
      return res.status(error.response.status).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message:"failed to update stock"
    });
  }
}

const getStockById = async (req,res) =>{
  try {

    const {id} = req.params;

    const response = await axios.get(
      `http://localhost:8001/api/v1/stocks/internal/stock/${id}`,
      {
        headers:{
          "x-internal-api-key":process.env.INTERNAL_API_KEY,
        },
      }
    );
    return res.status(200).json(
      response.data
    );
    
  } catch (error) {
    console.log(error.response?.data || error.message);

    if (error.response) {
      return res.status(error.response.status).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message: "failed to get stock",
    });
  }
};


const searchStock = async (req, res) => {

  try {

    const { symbol, name } = req.query;

    const response = await axios.get(

      "http://localhost:8001/api/v1/stocks/internal/search-stock",

      {
        params: {
          symbol,
          name,
        },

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

    console.log(error.response?.data || error.message);

    if (error.response) {
      return res.status(error.response.status).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message: "failed to search stock",
    });
  }
};







/*=========================================== MF CONTROLLERS ======================================== */

const addMutualFund = async (req, res) => {

  try {

    /*==================== INTERNAL API CALL ====================*/

    const response = await axios.post(

      "http://localhost:8002/api/v1/mutualfund/internal/create",

      {
        ...req.body,
        created_by: req.user.id,
        created_by_name:
          `${req.user.first_name || ""} ${req.user.last_name || ""}`.trim(),
      },

      {
        headers: {
          "x-internal-api-key":
            process.env.INTERNAL_API_KEY,
        },
      }
    );

    /*==================== SUCCESS RESPONSE ====================*/

    return res.status(201).json(
      response.data
    );

  } catch (error) {

    console.log(
      error.response?.data || error.message
    );

    /*==================== ERROR RESPONSE ====================*/

    if (error.response) {

      return res.status(
        error.response.status
      ).json(
        error.response.data
      );
    }

    return res.status(500).json({
      message:
        "failed to add mutual fund",
    });
  }
};

/*=========================================== MF ADMIN CONTROLLERS ======================================== */

const getAllMutualFunds = async (req, res) => {

  try {

    const response = await axios.get(

      "http://localhost:8002/api/v1/mutualfund/internal/all",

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
        "failed to fetch mutual funds",
    });
  }
};


const getMutualFundById = async (req, res) => {

  try {

    const { id } = req.params;

    const response = await axios.get(

      `http://localhost:8002/api/v1/mutualfund/internal/${id}`,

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
        "failed to fetch mutual fund",
    });
  }
};


const updateMutualFund = async (req, res) => {

  try {

    const { id } = req.params;

    const response = await axios.put(

      `http://localhost:8002/api/v1/mutualfund/internal/update/${id}`,

      req.body,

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
        "failed to update mutual fund",
    });
  }
};


const deleteMutualFund = async (req, res) => {

  try {

    const { id } = req.params;

    const response = await axios.delete(

      `http://localhost:8002/api/v1/mutualfund/internal/delete/${id}`,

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
        "failed to delete mutual fund",
    });
  }
};


const toggleMutualFundStatus = async (req, res) => {

  try {

    const { id } = req.params;

    const response = await axios.patch(

      `http://localhost:8002/api/v1/mutualfund/internal/status/${id}`,

      {},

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
        "failed to toggle mutual fund status",
    });
  }
};


/*=========================================== ADMIN HOLDINGS BY PAN ======================================== */

const MF_SERVER =
  "http://localhost:8002/api/v1/mutualfund";

const STOCK_SERVER =
  "http://localhost:8001/api/v1/stocks";

const intHeaders = {
  "x-internal-api-key":
    process.env.INTERNAL_API_KEY,
};

/*==================== HELPER: FIND USER BY PAN ====================*/

const findUserByPan = async (pan) => {

  const user = await User.findOne({
    where: { pan },
  });

  return user;
};


/*==================== ADMIN GET INVESTOR MF HOLDINGS ====================*/

const adminGetMFHoldings =
  async (req, res) => {

  try {

    const { pan } = req.params;

    const user =
      await findUserByPan(pan);

    if (!user) {

      return res.status(404).json({
        message:
          "investor not found with this pan",
      });
    }

    const response = await axios.get(

      `${MF_SERVER}/internal/holdings-with-nav/${user.id}`,

      { headers: intHeaders }
    );

    return res.status(200).json({

      investor: {
        id: user.id,
        name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        pan: user.pan,
      },
      holdings:
        response.data,
    });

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


/*==================== ADMIN GET INVESTOR STOCK HOLDINGS ====================*/

const adminGetStockHoldings =
  async (req, res) => {

  try {

    const { pan } = req.params;

    const user =
      await findUserByPan(pan);

    if (!user) {

      return res.status(404).json({
        message:
          "investor not found with this pan",
      });
    }

    const holdings =
      await StockHolding.findAll({

        where: {
          investor_id: user.id,
        },

        order: [
          ["createdAt", "DESC"],
        ],
      });

    if (holdings.length === 0) {

      return res.status(200).json({

        investor: {
          id: user.id,
          name: `${user.first_name} ${user.last_name}`,
          email: user.email,
          pan: user.pan,
        },
        holdings: {
          stocks: [],
          totalInvested: 0,
          totalCurrentValue: 0,
        },
      });
    }

    /* fetch current prices */

    const pricePromises =
      holdings.map((h) =>

        axios
          .get(

            `${STOCK_SERVER}/internal/stock/${h.stock_id}`,

            { headers: intHeaders }
          )
          .then((r) => r.data.stock)
          .catch(() => null)
      );

    const stocks =
      await Promise.all(
        pricePromises
      );

    const priceMap = {};

    stocks.forEach((stock) => {

      if (stock) {

        priceMap[stock.id] = {
          current_price:
            Number(
              stock.current_price
            ),
        };
      }
    });

    let totalInvested = 0;

    let totalCurrentValue = 0;

    const enrichedHoldings =
      holdings.map((h) => {

      const cp =
        priceMap[h.stock_id]
          ?.current_price || 0;

      const qty = Number(h.quantity);

      const invested =
        Number(
          h.invested_amount
        );

      const currentValue =
        qty * cp;

      totalInvested += invested;

      totalCurrentValue +=
        currentValue;

      return {
        stock_id:
          h.stock_id,
        stock_symbol:
          h.stock_symbol,
        stock_name:
          h.stock_name,
        quantity: qty,
        average_buy_price:
          Number(
            h.average_buy_price
          ),
        current_market_price:
          cp,
        invested_amount:
          invested,
        current_value:
          currentValue,
        profit_loss:
          currentValue -
          invested,
      };
    });

    return res.status(200).json({

      investor: {
        id: user.id,
        name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        pan: user.pan,
      },
      holdings: {
        stocks:
          enrichedHoldings,
        totalInvested,
        totalCurrentValue,
      },
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message:
        "failed to fetch stock holdings",
    });
  }
};


/*==================== ADMIN GET COMPLETE PORTFOLIO ====================*/

const adminGetBothHoldings =
  async (req, res) => {

  try {

    const { pan } = req.params;

    const user =
      await findUserByPan(pan);

    if (!user) {

      return res.status(404).json({
        message:
          "investor not found with this pan",
      });
    }

    const [mfResult, stockResult] =
      await Promise.all([

        axios
          .get(

            `${MF_SERVER}/internal/holdings-with-nav/${user.id}`,

            { headers: intHeaders }
          )
          .then((r) => r.data)
          .catch(() => ({
            mutualFunds: [],
            totalInvested: 0,
            totalCurrentValue: 0,
          })),

        StockHolding.findAll({

          where: {
            investor_id:
              user.id,
          },

          order: [
            ["createdAt", "DESC"],
          ],
        }),
      ]);

    const mfFunds =
      mfResult.mutualFunds || [];

    /* enrich stock holdings */

    const pricePromises =
      stockResult.map((h) =>

        axios
          .get(

            `${STOCK_SERVER}/internal/stock/${h.stock_id}`,

            { headers: intHeaders }
          )
          .then((r) => r.data.stock)
          .catch(() => null)
      );

    const stockPrices =
      await Promise.all(
        pricePromises
      );

    const priceMap = {};

    stockPrices.forEach((s) => {

      if (s) {

        priceMap[s.id] = {
          current_price:
            Number(
              s.current_price
            ),
        };
      }
    });

    let stockTotalInvested = 0;

    let stockTotalValue = 0;

    const enrichedStocks =
      stockResult.map((h) => {

      const cp =
        priceMap[h.stock_id]
          ?.current_price || 0;

      const qty = Number(h.quantity);

      const invested =
        Number(
          h.invested_amount
        );

      const currentValue =
        qty * cp;

      stockTotalInvested +=
        invested;

      stockTotalValue +=
        currentValue;

      return {
        stock_id:
          h.stock_id,
        stock_symbol:
          h.stock_symbol,
        stock_name:
          h.stock_name,
        quantity: qty,
        average_buy_price:
          Number(
            h.average_buy_price
          ),
        current_market_price:
          cp,
        invested_amount:
          invested,
        current_value:
          currentValue,
        profit_loss:
          currentValue -
          invested,
      };
    });

    const totalInvested =
      (mfResult.totalInvested ||
        0) + stockTotalInvested;

    const totalCurrentValue =
      (mfResult.totalCurrentValue ||
        0) + stockTotalValue;

    return res.status(200).json({

      investor: {
        id: user.id,
        name: `${user.first_name} ${user.last_name}`,
        email: user.email,
        pan: user.pan,
      },
      stocks:
        enrichedStocks,
      mutualFunds:
        mfFunds,
      portfolioSummary: {
        totalInvestedAmount:
          totalInvested,
        currentPortfolioValue:
          totalCurrentValue,
        overallProfitLoss:
          totalCurrentValue -
          totalInvested,
      },
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message:
        "failed to fetch portfolio",
    });
  }
};


/*=========================================== ADMIN AUDIT LOGS ======================================== */

/*==================== GET ALL AUDIT LOGS ====================*/

const getAllAuditLogs =
  async (req, res) => {

  try {

    const logs =
      await InvestorAuditLog.findAll({

        order: [
          ["created_at", "DESC"],
        ],
      });

    return res.status(200).json({

      success: true,
      totalLogs:
        logs.length,
      logs,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      success: false,
      message:
        "failed to fetch audit logs",
    });
  }
};


/*==================== FILTER AUDIT LOGS ====================*/

const filterAuditLogs =
  async (req, res) => {

  try {

    const {
      investor_id,
      investor_name,
      investor_pan,
      action,
      module,
      from_date,
      to_date,
    } = req.query;

    const where: any = {};

    if (investor_id) {
      where.investor_id =
        investor_id;
    }

    if (investor_name) {
      where.investor_name = {
        [Op.like]: `%${investor_name}%`,
      };
    }

    if (investor_pan) {
      where.investor_pan =
        investor_pan;
    }

    if (action) {
      where.action = action;
    }

    if (module) {
      where.module = module;
    }

    if (from_date || to_date) {

      where.created_at = {};

      if (from_date) {
        where.created_at[
          Op.gte
        ] = new Date(from_date);
      }

      if (to_date) {
        where.created_at[
          Op.lte
        ] = new Date(to_date);
      }
    }

    const logs =
      await InvestorAuditLog.findAll({

        where,

        order: [
          ["created_at", "DESC"],
        ],
      });

    return res.status(200).json({

      success: true,
      totalLogs:
        logs.length,
      logs,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      success: false,
      message:
        "failed to filter audit logs",
    });
  }
};


export { 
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
};
