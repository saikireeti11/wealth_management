import Stock from "../models/stocks.model";
import { Op } from "sequelize";
const addStock = async (req, res) => {

  try {

    const {
      stock_name,
      stock_symbol,
      sector,
      current_price,
      exchange,
      created_by
    } = req.body;

    /*==================== CHECK EXISTING STOCK ====================*/

    const existingStock = await Stock.findOne({
      where: { stock_symbol }
    });

    if (existingStock) {

      return res.status(400).json({
        message: "stock already exists",
      });
    }

    /*==================== CREATE STOCK ====================*/

    const stock = await Stock.create({
      stock_name,
      stock_symbol,
      sector,
      current_price,
      exchange,
      created_by,
    });

    return res.status(201).json({
      message: "stock added successfully",
      stock,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: "internal server error",
    });
  }
};

const getAllStocks = async (req, res) => {
  try {
    const stocks = await Stock.findAll({
      order: [["id", "ASC"]],
    });

    return res.status(200).json({
      totalStocks: stocks.length,
      stocks,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "internal server error",
    });
  }
};



const deactivateStock = async (req, res) => {

  try {

    const { id } = req.params;

    /*==================== FIND STOCK ====================*/

    const stock = await Stock.findByPk(id);

    /*==================== STOCK NOT FOUND ====================*/

    if (!stock) {

      return res.status(404).json({
        message: "stock not found",
      });
    }

    /*==================== ALREADY DEACTIVATED ====================*/

    if (!stock.isActive) {

      return res.status(200).json({
        message: "stock already deactivated",
      });
    }

    /*==================== DEACTIVATE STOCK ====================*/

    stock.isActive = false;

    await stock.save();

    /*==================== RESPONSE ====================*/

    return res.status(200).json({
      message: "stock deactivated successfully",
      stock,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: "internal server error",
    });
  }
};

const activateStock = async(req,res) =>
{
  try {

    const {id} = req.params;
    const stock = await Stock.findByPk(id);


    if(!stock)
    {
      return res.status(404).json({
        message:"stock not found"
      });
    }

    if(stock.isActive)
    {
      return res.status(200).json({
        message:"stock already activated"
      });
    }

    stock.isActive=true;

    await stock.save();
    return res.status(200).json({
      message: "stock activated successfully",
      stock,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message:"internal server error"
    });
    
  }
};

const updateStock = async (req,res) =>
{
  try {

    const {id} = req.params;

    const {
      stock_name,
      stock_symbol,
      sector,
      current_price,
      exchange
    } = req.body;

    const stock = await Stock.findByPk(id);

    if(!stock)
    {
      return res.status(404).json({
        message:"stock not found"
      });
    }

    if(stock_symbol)
    {
      const existingStock = await Stock.findOne({
        where:{stock_symbol}
      });

      if(existingStock && existingStock.id !==stock.id)
      {
        return res.status(400).json({
          message:"stock symbol already exist"
        });
      }
    }

    stock.stock_name = stock_name ?? stock.stock_name;
    stock.stock_symbol = stock_symbol ?? stock.stock_symbol;
    stock.sector = sector ?? stock.sector;
    stock.current_price = current_price ?? stock.current_price;
    stock.exchange = exchange ?? stock.exchange;

    await stock.save();

    return res.status(200).json({
      message:"stock updated successfully",
      stock,
    });

    
  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message:"internal server error"
    });
  }
};

const getStockById = async (req,res) =>{
  try {

    const {id} = req.params;

    const stock = await Stock.findByPk(id);

    if(!stock)
    {
      return res.status(404).json({
        message:"stock not found"
      });
    }

    return res.status(200).json({
      message:"stock found",
      stock
    });
    
  } catch (error) {
    return res.status(500).json({
      message:"internal server error"
    });
  }
};



const searchStock = async (req, res) => {

  try {

    const { symbol, name } = req.query;

    /*==================== VALIDATION ====================*/

    if (!symbol && !name) {

      return res.status(400).json({
        message:
          "provide symbol or name",
      });
    }

    /*==================== SEARCH STOCK ====================*/

    const stocks = await Stock.findAll({

      where: {

        [Op.or]: [

          symbol
            ? {
                stock_symbol: {
                  [Op.like]: `%${symbol}%`,
                },
              }
            : null,

          name
            ? {
                stock_name: {
                  [Op.like]: `%${name}%`,
                },
              }
            : null,
        ],
      },

      order: [["id", "ASC"]],
    });

    /*==================== NO STOCK FOUND ====================*/

    if (stocks.length === 0) {

      return res.status(404).json({
        message: "no stocks found",
      });
    }

    /*==================== RESPONSE ====================*/

    return res.status(200).json({
      totalStocks: stocks.length,
      stocks,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message: "internal server error",
    });
  }
};

const getActiveStocks = async (req, res) => {

  try {

    const stocks = await Stock.findAll({

      where: {
        isActive: true,
      },

      order: [["id", "ASC"]],
    });

    return res.status(200).json({

      totalStocks:
        stocks.length,

      stocks,
    });

  } catch (error) {

    console.log(error);

    return res.status(500).json({
      message:
        "internal server error",
    });
  }
};

export {
    addStock,
    getAllStocks,
    deactivateStock,
    activateStock,
    updateStock,
    getStockById,
    searchStock,
    getActiveStocks
};
