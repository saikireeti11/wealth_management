import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface StockHoldingAttributes {
  id?: number;
  investor_id: number;
  investor_first_name: string;
  investor_last_name: string;
  investor_email: string;
  investor_pan?: string;
  stock_id: number;
  stock_symbol: string;
  stock_name: string;
  quantity?: number;
  average_buy_price?: number;
  invested_amount?: number;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;
}
const _StockHolding = sequelize.define(

  "StockHolding",

  {

    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    investor_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    investor_first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    investor_last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    investor_email: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    investor_pan: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    stock_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    stock_symbol: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    stock_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    quantity: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    average_buy_price: {
      type: DataTypes.DECIMAL(10,2),
      defaultValue: 0,
    },

    invested_amount: {
      type: DataTypes.DECIMAL(12,2),
      defaultValue: 0,
    },
  },

  {
    tableName:
      "stock_holdings",

    timestamps: true,
  }
);

const StockHolding = _StockHolding as ModelCtor<Model<StockHoldingAttributes> & StockHoldingAttributes>;
export default StockHolding;
