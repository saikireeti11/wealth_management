import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface InvestorAuditLogAttributes {
  id?: number;
  investor_id: number;
  investor_name?: string;
  investor_email?: string;
  investor_pan?: string;
  action: string;
  module?: string;
  description?: string;
  request_method?: string;
  request_url?: string;
  request_body?: any;
  old_value?: any;
  new_value?: any;
  ip_address?: string;
  user_agent?: string;
  status?: string;
  readonly created_at?: Date;
  req?: any;
}
const _InvestorAuditLog = sequelize.define(

  "InvestorAuditLog",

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

    investor_name: {
      type: DataTypes.STRING,
    },

    investor_email: {
      type: DataTypes.STRING,
    },

    investor_pan: {
      type: DataTypes.STRING,
    },

    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    module: {
      type: DataTypes.STRING,
    },

    description: {
      type: DataTypes.TEXT,
    },

    request_method: {
      type: DataTypes.STRING,
    },

    request_url: {
      type: DataTypes.STRING,
    },

    request_body: {
      type: DataTypes.JSON,
    },

    old_value: {
      type: DataTypes.JSON,
    },

    new_value: {
      type: DataTypes.JSON,
    },

    ip_address: {
      type: DataTypes.STRING,
    },

    user_agent: {
      type: DataTypes.TEXT,
    },

    status: {
      type: DataTypes.STRING,
      defaultValue: "SUCCESS",
    },
  },

  {
    tableName: "investor_audit_logs",
    timestamps: true,
    createdAt: "created_at",
    updatedAt: false,
  }
);

const InvestorAuditLog = _InvestorAuditLog as ModelCtor<Model<InvestorAuditLogAttributes> & InvestorAuditLogAttributes>;
export default InvestorAuditLog;
