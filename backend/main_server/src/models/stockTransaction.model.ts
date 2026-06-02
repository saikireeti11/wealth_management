import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface StockTransactionAttributes {
  id?: number;
  investor_id: number;
  investor_first_name: string;
  investor_last_name: string;
  investor_email: string;
  stock_id: number;
  stock_symbol: string;
  stock_name: string;
  transaction_type: string;
  quantity: number;
  price_per_share: number;
  total_amount: number;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;
}
const _StockTransaction = sequelize.define(

  "StockTransaction",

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

    transaction_type: {
      type: DataTypes.ENUM(
        "BUY",
        "SELL"
      ),

      allowNull: false,
    },

    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    price_per_share: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: false,
    },

    total_amount: {
      type: DataTypes.DECIMAL(12,2),
      allowNull: false,
    },
  },

  {
    tableName:
      "stock_transactions",

    timestamps: true,
  }
);

const StockTransaction = _StockTransaction as ModelCtor<Model<StockTransactionAttributes> & StockTransactionAttributes>;
export default StockTransaction;
