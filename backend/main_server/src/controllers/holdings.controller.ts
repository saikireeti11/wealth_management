import axios from "axios";
import StockHolding from "../models/stockHolding.model";
import createInvestorAuditLog from "../utils/auditHelper";

const MF_SERVER =
  "http://localhost:8002/api/v1/mutualfund";

const STOCK_SERVER =
  "http://localhost:8001/api/v1/stocks";

const headers = {
  "x-internal-api-key":
    process.env.INTERNAL_API_KEY,
};


/*==================== GET MF HOLDINGS ====================*/

const getMFHoldingsWithPL =
  async (req, res) => {

  try {

    const response = await axios.get(

      `${MF_SERVER}/internal/holdings-with-nav/${req.user.id}`,

      { headers }
    );

    await createInvestorAuditLog({
      user_id: req.user.id,
      action: "VIEW_PORTFOLIO",
      module: "PORTFOLIO",
      description:
        "Viewed MF holdings with P&L",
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

    return res.status(200).json({

      success: true,
      mutualFunds: [],
      totalHoldings: 0,
      totalInvested: 0,
      totalCurrentValue: 0,
      totalProfitLoss: 0,
    });
  }
};


/*==================== GET STOCK HOLDINGS ====================*/

const getStockHoldingsWithPL =
  async (req, res) => {

  try {

    const result =
      await getLocalStockHoldings(
        req.user.id
      );

    await createInvestorAuditLog({
      user_id: req.user.id,
      action: "VIEW_PORTFOLIO",
      module: "PORTFOLIO",
      description:
        "Viewed stock holdings with P&L",
      req,
    });

    return res.status(200).json({

      success: true,
      stocks: result.stocks,
      totalHoldings:
        result.stocks.length,
      totalInvested:
        result.totalInvested,
      totalCurrentValue:
        result.totalCurrentValue,
      totalProfitLoss:
        result.totalCurrentValue -
        result.totalInvested,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({

      success: false,
      message:
        "internal server error",
    });
  }
};


/*==================== GET BOTH HOLDINGS ====================*/

const getBothHoldings =
  async (req, res) => {

  try {

    const [mfResult, stockResult] =
      await Promise.all([

        axios
          .get(

            `${MF_SERVER}/internal/holdings-with-nav/${req.user.id}`,

            { headers }
          )
          .then((r) => r.data)
          .catch(() => ({
            mutualFunds: [],
            totalInvested: 0,
            totalCurrentValue: 0,
          })),

        getLocalStockHoldings(
          req.user.id
        ),
      ]);

    const mfFunds =
      mfResult.mutualFunds || [];

    const stockHoldings =
      stockResult.stocks || [];

    const totalInvested =
      (mfResult.totalInvested || 0) +
      (stockResult.totalInvested || 0);

    const totalCurrentValue =
      (mfResult.totalCurrentValue ||
        0) +
      (stockResult.totalCurrentValue ||
        0);

    await createInvestorAuditLog({
      user_id: req.user.id,
      action: "VIEW_PORTFOLIO",
      module: "PORTFOLIO",
      description:
        "Viewed complete portfolio",
      req,
      new_value: {
        totalInvested,
        totalCurrentValue,
        overallProfitLoss:
          totalCurrentValue -
          totalInvested,
      },
    });

    return res.status(200).json({

      success: true,
      stocks: stockHoldings,
      mutualFunds: mfFunds,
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

      success: false,
      message:
        "internal server error",
    });
  }
};


/*==================== HELPER: GET LOCAL STOCK HOLDINGS ====================*/

const getLocalStockHoldings =
  async (userId) => {

  const holdings =
    await StockHolding.findAll({

      where: {
        investor_id: userId,
      },

      order: [
        ["createdAt", "DESC"],
      ],
    });

  if (holdings.length === 0) {

    return {
      stocks: [],
      totalInvested: 0,
      totalCurrentValue: 0,
    };
  }

  const stockIds = holdings.map(
    (h) => h.stock_id
  );

  const pricePromises =
    stockIds.map((id) =>

      axios
        .get(

          `${STOCK_SERVER}/internal/stock/${id}`,

          { headers }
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
        stock_symbol:
          stock.stock_symbol,
        stock_name:
          stock.stock_name,
      };
    }
  });

  let totalInvested = 0;

  let totalCurrentValue = 0;

  const enrichedHoldings =
    holdings.map((h) => {

    const stockInfo =
      priceMap[h.stock_id] || {};

    const currentPrice =
      stockInfo.current_price || 0;

    const quantity =
      Number(h.quantity);

    const invested =
      Number(h.invested_amount);

    const currentValue =
      quantity * currentPrice;

    const pl =
      currentValue - invested;

    totalInvested += invested;

    totalCurrentValue +=
      currentValue;

    return {
      stock_id: h.stock_id,
      stock_symbol:
        stockInfo.stock_symbol ||
        h.stock_symbol,
      company_name:
        stockInfo.stock_name ||
        h.stock_name,
      quantity,
      average_buy_price:
        Number(
          h.average_buy_price
        ),
      current_market_price:
        currentPrice,
      invested_amount:
        invested,
      current_value:
        currentValue,
      profit_loss: pl,
    };
  });

  return {
    stocks: enrichedHoldings,
    totalInvested,
    totalCurrentValue,
  };
};


export {
  getMFHoldingsWithPL,
  getStockHoldingsWithPL,
  getBothHoldings,
};
