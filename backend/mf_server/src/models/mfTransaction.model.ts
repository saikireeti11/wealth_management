// models/mfTransaction.model.js

import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface MFTransactionAttributes {
  id?: number;
  user_id: number;
  user_first_name: string;
  user_last_name: string;
  user_email: string;
  mf_id: number;
  fund_name: string;
  transaction_type: string;
  amount: number;
  units: number;
  nav: number;
  status?: string;
  readonly created_at?: Date;
}
const _MFTransaction = sequelize.define(

  "MFTransaction",

  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    user_first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    user_last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    user_email: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    mf_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    fund_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    transaction_type: {
      type: DataTypes.ENUM("BUY", "SELL"),
      allowNull: false,
    },

    amount: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: false,
    },

    units: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },

    nav: {
      type: DataTypes.DECIMAL(12, 4),
      allowNull: false,
    },

    status: {
      type: DataTypes.STRING,
      defaultValue: "COMPLETED",
    },
  },

  {
    tableName: "mf_transactions",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  }
);

const MFTransaction = _MFTransaction as ModelCtor<Model<MFTransactionAttributes> & MFTransactionAttributes>;
export default MFTransaction;
