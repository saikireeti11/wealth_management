import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface AuditLogAttributes {
  id?: number;
  user_id?: number;
  action: string;
  description: string;
  ip_address?: string;
  user_agent?: string;
  req?: any;
}
const _AuditLog = sequelize.define(
  "AuditLog",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    user_id: {
      type: DataTypes.INTEGER,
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

    ip_address: {
      type: DataTypes.STRING,
    },

    user_agent: {
      type: DataTypes.TEXT,
    },
  },
  {
    tableName: "audit_logs",
    timestamps: true,
  }
);

const AuditLog = _AuditLog as ModelCtor<Model<AuditLogAttributes> & AuditLogAttributes>;
export default AuditLog;
