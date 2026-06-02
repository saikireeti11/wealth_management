// models/mfHolding.model.js

import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface MFHoldingAttributes {
  id?: number;
  user_id: number;
  user_first_name: string;
  user_last_name: string;
  user_email: string;
  mf_id: number;
  fund_name: string;
  total_units?: number;
  invested_amount?: number;
  average_nav?: number;
  readonly created_at?: Date;
  readonly updated_at?: Date;
}
const _MFHolding = sequelize.define(

  "MFHolding",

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

    total_units: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    invested_amount: {
      type: DataTypes.DECIMAL(12, 2),
      defaultValue: 0,
    },

    average_nav: {
      type: DataTypes.DECIMAL(12, 4),
      defaultValue: 0,
    },
  },

  {
    tableName: "mf_holdings",
    timestamps: true,
    updatedAt: "updated_at",
    createdAt: "created_at",
  }
);

const MFHolding = _MFHolding as ModelCtor<Model<MFHoldingAttributes> & MFHoldingAttributes>;
export default MFHolding;
