import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface MutualFundAttributes {
  id?: number;
  fundName: string;
  category: string;
  nav: number;
  riskLevel: string;
  returns1Y?: number;
  returns3Y?: number;
  returns5Y?: number;
  expenseRatio?: number;
  minimumInvestment?: number;
  fundManager?: string;
  aum?: number;
  isActive?: boolean;
  created_by: number;
  created_by_name: string;
}
const _MutualFund = sequelize.define("MutualFund", {
  
  fundName: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },

  nav: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },

  riskLevel: {
    type: DataTypes.ENUM("Low", "Moderate", "High"),
    allowNull: false,
  },

  returns1Y: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },

  returns3Y: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },

  returns5Y: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },

  expenseRatio: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },

  minimumInvestment: {
    type: DataTypes.INTEGER,
    defaultValue: 500,
  },

  fundManager: {
    type: DataTypes.STRING,
  },

  aum: {
    type: DataTypes.BIGINT,
  },

  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },

  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },

  created_by_name: {
    type: DataTypes.STRING,
    allowNull: false,
  }

});

const MutualFund = _MutualFund as ModelCtor<Model<MutualFundAttributes> & MutualFundAttributes>;
export default MutualFund;
