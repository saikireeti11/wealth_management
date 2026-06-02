import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface StockAttributes {
  id?: number;
  stock_name: string;
  stock_symbol: string;
  sector: string;
  current_price: number;
  exchange?: string;
  isActive?: boolean;
  created_by: number;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;
}
const _Stock = sequelize.define(
  "Stock",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    stock_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    stock_symbol: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    sector: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    current_price: {
      type: DataTypes.DECIMAL(10,2),
      allowNull: false,
    },

    exchange: {
      type: DataTypes.ENUM("NSE", "BSE"),
      defaultValue: "NSE",
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },

    created_by: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
  },

  {
    tableName: "stocks",
    timestamps: true,
  }
);

const Stock = _Stock as ModelCtor<Model<StockAttributes> & StockAttributes>;
export default Stock;
