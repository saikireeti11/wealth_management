import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface StockAuditLogAttributes {
  id?: number;
  admin_id: number;
  admin_first_name: string;
  admin_last_name: string;
  admin_email: string;
  stock_id?: number;
  stock_symbol?: string;
  action: string;
  description: string;
  old_value?: any;
  new_value?: any;
  error_message?: string;
  ip_address?: string;
  user_agent?: string;
  req?: any;
}
const _StockAuditLog = sequelize.define(

  "StockAuditLog",

  {

    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    admin_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },

    admin_first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    admin_last_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    admin_email: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    stock_id: {
  type: DataTypes.INTEGER,
  allowNull: true,
},
    stock_symbol: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },

    old_value: {
      type: DataTypes.JSON,
    },

    new_value: {
      type: DataTypes.JSON,
    },

    error_message: {
      type: DataTypes.TEXT,
    },

    ip_address: {
      type: DataTypes.STRING,
    },

    user_agent: {
      type: DataTypes.TEXT,
    },
  },

  {
    tableName: "stock_audit_logs",

    timestamps: true,
  });

const StockAuditLog = _StockAuditLog as ModelCtor<Model<StockAuditLogAttributes> & StockAuditLogAttributes>;
export default StockAuditLog;


