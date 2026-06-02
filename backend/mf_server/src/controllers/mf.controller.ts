// controllers/mutualfund.controller.js

import MutualFund from "../models/mf.model";
import MFHolding from "../models/mfHolding.model";
import MFTransaction from "../models/mfTransaction.model";


/*==================== BUY MUTUAL FUND ====================*/

const buyMutualFund = async (req, res) => {

  try {

    const {
      user_id,
      user_first_name,
      user_last_name,
      user_email,
      mf_id,
      amount,
    } = req.body;

    /*==================== VALIDATION ====================*/

    if (!user_id || !mf_id || !amount) {

      return res.status(400).json({
        success: false,
        message:
          "user_id, mf_id, and amount are required",
      });
    }

    if (amount <= 0) {

      return res.status(400).json({
        success: false,
        message:
          "amount must be greater than 0",
      });
    }

    /*==================== FETCH MUTUAL FUND ====================*/

    const mutualFund =
      await MutualFund.findByPk(mf_id);

    if (!mutualFund) {

      return res.status(404).json({
        success: false,
        message:
          "mutual fund not found",
      });
    }

    if (!mutualFund.isActive) {

      return res.status(400).json({
        success: false,
        message:
          "mutual fund is not active",
      });
    }

    /*==================== CALCULATE UNITS ====================*/

    const currentNav =
      Number(mutualFund.nav);

    const units =
      Number(amount) / currentNav;

    /*==================== CREATE TRANSACTION ====================*/

    await MFTransaction.create({

      user_id,
      user_first_name,
      user_last_name,
      user_email,
      mf_id,
      fund_name:
        mutualFund.fundName,
      transaction_type:
        "BUY",
      amount:
        Number(amount),
      units,
      nav: currentNav,
      status:
        "COMPLETED",
    });

    /*==================== UPDATE HOLDINGS ====================*/

    let holding =
      await MFHolding.findOne({

        where: {
          user_id,
          mf_id,
        },
      });

    if (!holding) {

      /*==================== CREATE NEW HOLDING ====================*/

      await MFHolding.create({

        user_id,
        user_first_name,
        user_last_name,
        user_email,
        mf_id,
        fund_name:
          mutualFund.fundName,
        total_units:
          units,
        invested_amount:
          Number(amount),
        average_nav:
          currentNav,
      });

    } else {

      /*==================== UPDATE EXISTING HOLDING ====================*/

      const newTotalUnits =
        Number(
          holding.total_units
        ) + units;

      const newInvestedAmount =

        Number(
          holding.invested_amount
        )

        + Number(amount);

      const avgNav =

        newInvestedAmount
        /
        newTotalUnits;

      holding.total_units =
        newTotalUnits;

      holding.invested_amount =
        newInvestedAmount;

      holding.average_nav =
        avgNav;

      await holding.save();
    }

    /*==================== RESPONSE ====================*/

    return res.status(201).json({

      success: true,
      message:
        "mutual fund purchased successfully",
      transaction: {
        mf_id,
        fund_name:
          mutualFund.fundName,
        amount:
          Number(amount),
        units,
        nav: currentNav,
        transaction_type:
          "BUY",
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


/*==================== SELL MUTUAL FUND ====================*/

const sellMutualFund = async (req, res) => {

  try {

    const {
      user_id,
      user_first_name,
      user_last_name,
      user_email,
      mf_id,
      units: sellUnits,
      amount: sellAmount,
    } = req.body;

    /*==================== VALIDATION ====================*/

    if (!user_id || !mf_id) {

      return res.status(400).json({
        success: false,
        message:
          "user_id and mf_id are required",
      });
    }

    if (
      !sellUnits &&
      !sellAmount
    ) {

      return res.status(400).json({
        success: false,
        message:
          "provide either units or amount to sell",
      });
    }

    /*==================== FETCH MUTUAL FUND ====================*/

    const mutualFund =
      await MutualFund.findByPk(mf_id);

    if (!mutualFund) {

      return res.status(404).json({
        success: false,
        message:
          "mutual fund not found",
      });
    }

    if (!mutualFund.isActive) {

      return res.status(400).json({
        success: false,
        message:
          "mutual fund is not active",
      });
    }

    /*==================== CHECK HOLDING ====================*/

    const holding =
      await MFHolding.findOne({

        where: {
          user_id,
          mf_id,
        },
      });

    if (!holding) {

      return res.status(404).json({
        success: false,
        message:
          "no holding found for this mutual fund",
      });
    }

    /*==================== CALCULATE UNITS TO SELL ====================*/

    const currentNav =
      Number(mutualFund.nav);

    let finalUnits;
    let finalAmount;

    if (sellUnits) {

      /* sell by units */

      finalUnits =
        Number(sellUnits);

      finalAmount =
        finalUnits * currentNav;

    } else {

      /* sell by amount */

      finalAmount =
        Number(sellAmount);

      finalUnits =
        finalAmount /
        currentNav;
    }

    /*==================== VALIDATE SUFFICIENT UNITS ====================*/

    const availableUnits =
      Number(
        holding.total_units
      );

    if (finalUnits > availableUnits) {

      return res.status(400).json({
        success: false,
        message:
          `insufficient units. available: ${availableUnits.toFixed(4)}, requested: ${finalUnits.toFixed(4)}`,
      });
    }

    if (finalUnits <= 0) {

      return res.status(400).json({
        success: false,
        message:
          "units to sell must be greater than 0",
      });
    }

    /*==================== CREATE TRANSACTION ====================*/

    await MFTransaction.create({

      user_id,
      user_first_name,
      user_last_name,
      user_email,
      mf_id,
      fund_name:
        mutualFund.fundName,
      transaction_type:
        "SELL",
      amount:
        finalAmount,
      units:
        finalUnits,
      nav: currentNav,
      status:
        "COMPLETED",
    });

    /*==================== UPDATE HOLDING ====================*/

    const remainingUnits =
      availableUnits -
      finalUnits;

    holding.total_units =
      remainingUnits;

    holding.invested_amount =

      Number(
        holding.average_nav
      )

      *

      remainingUnits;

    if (remainingUnits <= 0) {

      await holding.destroy();

    } else {

      await holding.save();
    }

    /*==================== RESPONSE ====================*/

    return res.status(200).json({

      success: true,
      message:
        "mutual fund sold successfully",
      transaction: {
        mf_id,
        fund_name:
          mutualFund.fundName,
        amount:
          finalAmount,
        units:
          finalUnits,
        nav: currentNav,
        transaction_type:
          "SELL",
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


/*==================== GET INVESTOR HOLDINGS ====================*/

const getInvestorHoldings =
  async (req, res) => {

  try {

    const { user_id } =
      req.params;

    const holdings =
      await MFHolding.findAll({

        where: { user_id },

        order: [
          ["created_at", "DESC"],
        ],
      });

    if (holdings.length === 0) {

      return res.status(404).json({

        success: false,
        message:
          "no holdings found",
      });
    }

    let totalInvested = 0;

    holdings.forEach((h) => {

      totalInvested += Number(
        h.invested_amount
      );
    });

    return res.status(200).json({

      success: true,
      totalHoldings:
        holdings.length,
      totalInvested,
      holdings,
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


/*==================== GET INVESTOR TRANSACTIONS ====================*/

const getInvestorTransactions =
  async (req, res) => {

  try {

    const { user_id } =
      req.params;

    const transactions =
      await MFTransaction.findAll({

        where: { user_id },

        order: [
          ["created_at", "DESC"],
        ],
      });

    if (
      transactions.length === 0
    ) {

      return res.status(404).json({

        success: false,
        message:
          "no transactions found",
      });
    }

    let totalBuyAmount = 0;

    let totalSellAmount = 0;

    transactions.forEach((t) => {

      if (
        t.transaction_type ===
        "BUY"
      ) {

        totalBuyAmount +=
          Number(t.amount);

      } else {

        totalSellAmount +=
          Number(t.amount);
      }
    });

    return res.status(200).json({

      success: true,
      totalTransactions:
        transactions.length,
      totalBuyAmount,
      totalSellAmount,
      transactions,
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


const createMutualFund = async (req, res) => {

  try {

    /*==================== REQUEST BODY ====================*/

    const {
      fundName,
      category,
      nav,
      riskLevel,
      returns1Y,
      returns3Y,
      returns5Y,
      expenseRatio,
      minimumInvestment,
      fundManager,
      aum,
      created_by,
      created_by_name,
    } = req.body;

    /*==================== VALIDATION ====================*/

    if (
      !fundName ||
      !category ||
      !nav ||
      !riskLevel
    ) {
      return res.status(400).json({
        success: false,
        message:
          "please enter all required fields",
      });
    }

    /*==================== CREATE MUTUAL FUND ====================*/

    const mutualFund =
      await MutualFund.create({

        fundName,

        category,

        nav,

        riskLevel,

        returns1Y,

        returns3Y,

        returns5Y,

        expenseRatio,

        minimumInvestment,

        fundManager,

        aum,

        created_by,
        created_by_name,
      });

    /*==================== RESPONSE ====================*/

    return res.status(201).json({

      success: true,

      message:
        "mutual fund created successfully",

      mutualFund,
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


/*==================== GET ALL MUTUAL FUNDS ====================*/

const getAllMutualFunds = async (req, res) => {

  try {

    const mutualFunds = await MutualFund.findAll({

      order: [["id", "ASC"]],
    });

    return res.status(200).json({

      totalMutualFunds:
        mutualFunds.length,
      mutualFunds,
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


/*==================== GET MUTUAL FUND BY ID ====================*/

const getMutualFundById = async (req, res) => {

  try {

    const { id } = req.params;

    const mutualFund =
      await MutualFund.findByPk(id);

    if (!mutualFund) {

      return res.status(404).json({

        success: false,
        message:
          "mutual fund not found",
      });
    }

    return res.status(200).json({

      success: true,
      mutualFund,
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


/*==================== UPDATE MUTUAL FUND ====================*/

const updateMutualFund = async (req, res) => {

  try {

    const { id } = req.params;

    const mutualFund =
      await MutualFund.findByPk(id);

    if (!mutualFund) {

      return res.status(404).json({

        success: false,
        message:
          "mutual fund not found",
      });
    }

    const {
      fundName,
      category,
      nav,
      riskLevel,
      returns1Y,
      returns3Y,
      returns5Y,
      expenseRatio,
      minimumInvestment,
      fundManager,
      aum,
    } = req.body;

    mutualFund.fundName =
      fundName ?? mutualFund.fundName;

    mutualFund.category =
      category ?? mutualFund.category;

    mutualFund.nav =
      nav ?? mutualFund.nav;

    mutualFund.riskLevel =
      riskLevel ?? mutualFund.riskLevel;

    mutualFund.returns1Y =
      returns1Y ?? mutualFund.returns1Y;

    mutualFund.returns3Y =
      returns3Y ?? mutualFund.returns3Y;

    mutualFund.returns5Y =
      returns5Y ?? mutualFund.returns5Y;

    mutualFund.expenseRatio =
      expenseRatio ?? mutualFund.expenseRatio;

    mutualFund.minimumInvestment =
      minimumInvestment ?? mutualFund.minimumInvestment;

    mutualFund.fundManager =
      fundManager ?? mutualFund.fundManager;

    mutualFund.aum =
      aum ?? mutualFund.aum;

    await mutualFund.save();

    return res.status(200).json({

      success: true,
      message:
        "mutual fund updated successfully",
      mutualFund,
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


/*==================== DELETE / DEACTIVATE MUTUAL FUND ====================*/

const deleteMutualFund = async (req, res) => {

  try {

    const { id } = req.params;

    const mutualFund =
      await MutualFund.findByPk(id);

    if (!mutualFund) {

      return res.status(404).json({

        success: false,
        message:
          "mutual fund not found",
      });
    }

    mutualFund.isActive = false;

    await mutualFund.save();

    return res.status(200).json({

      success: true,
      message:
        "mutual fund deactivated successfully",
      mutualFund,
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


/*==================== TOGGLE ACTIVATE / DEACTIVATE STATUS ====================*/

const toggleMutualFundStatus =
  async (req, res) => {

  try {

    const { id } = req.params;

    const mutualFund =
      await MutualFund.findByPk(id);

    if (!mutualFund) {

      return res.status(404).json({

        success: false,
        message:
          "mutual fund not found",
      });
    }

    mutualFund.isActive =
      !mutualFund.isActive;

    await mutualFund.save();

    const statusMsg =
      mutualFund.isActive
        ? "activated"
        : "deactivated";

    return res.status(200).json({

      success: true,
      message:
        `mutual fund ${statusMsg} successfully`,
      mutualFund,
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


/*==================== GET ACTIVE MUTUAL FUNDS ====================*/

const getActiveMutualFunds =
  async (req, res) => {

  try {

    const mutualFunds =
      await MutualFund.findAll({

        where: {
          isActive: true,
        },

        order: [["id", "ASC"]],
      });

    return res.status(200).json({

      totalMutualFunds:
        mutualFunds.length,
      mutualFunds,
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


/*==================== GET HOLDINGS WITH CURRENT NAV & P&L ====================*/

const getHoldingsWithNav =
  async (req, res) => {

  try {

    const { user_id } =
      req.params;

    const holdings =
      await MFHolding.findAll({

        where: { user_id },

        order: [
          ["created_at", "DESC"],
        ],
      });

    if (holdings.length === 0) {

      return res.status(200).json({

        success: true,
        mutualFunds: [],
        totalHoldings: 0,
        totalInvested: 0,
        totalCurrentValue: 0,
        totalProfitLoss: 0,
      });
    }

    /*==================== FETCH CURRENT NAVs ====================*/

    const mfIds = holdings.map(
      (h) => h.mf_id
    );

    const mutualFunds =
      await MutualFund.findAll({

        where: { id: mfIds },

        attributes: [
          "id",
          "fundName",
          "category",
          "nav",
        ],
      });

    const navMap = {};

    mutualFunds.forEach((mf) => {

      navMap[mf.id] = {
        fundName: mf.fundName,
        category: mf.category,
        currentNav:
          Number(mf.nav),
      };
    });

    /*==================== BUILD RESPONSE ====================*/

    let totalInvested = 0;

    let totalCurrentValue = 0;

    const enrichedHoldings =
      holdings.map((h) => {

      const mfInfo =
        navMap[h.mf_id] || {};

      const currentNav =
        mfInfo.currentNav || 0;

      const totalUnits =
        Number(h.total_units);

      const invested =
        Number(
          h.invested_amount
        );

      const currentValue =
        totalUnits * currentNav;

      const pl =
        currentValue - invested;

      totalInvested += invested;

      totalCurrentValue +=
        currentValue;

      return {
        mf_id: h.mf_id,
        fund_name:
          h.fund_name,
        category:
          mfInfo.category || null,
        total_units:
          totalUnits,
        average_nav:
          Number(h.average_nav),
        current_nav:
          currentNav,
        invested_amount:
          invested,
        current_value:
          currentValue,
        profit_loss:
          pl,
      };
    });

    return res.status(200).json({

      success: true,
      mutualFunds:
        enrichedHoldings,
      totalHoldings:
        enrichedHoldings.length,
      totalInvested,
      totalCurrentValue,
      totalProfitLoss:
        totalCurrentValue -
        totalInvested,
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


export {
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
}; 