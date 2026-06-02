import { Model, ModelCtor, DataTypes } from "sequelize";
import sequelize from "../db/index";

interface UserAttributes {
  id?: number;
  first_name: string;
  last_name: string;
  email: string;
  mbl: string;
  pan: string;
  password: string;
  role: string;
  isActive?: boolean;
  readonly createdAt?: Date;
  readonly updatedAt?: Date;
}
const _User = sequelize.define(
    "User",
    {
        id:
        {
            type:DataTypes.INTEGER,
            autoIncrement:true,
            primaryKey:true
        },
        first_name:
        {
            type:DataTypes.STRING,
            allowNull:false
        },
        last_name:
        {
            type:DataTypes.STRING,
            allowNull:false
        },
        email:
        {
            type:DataTypes.STRING,
            allowNull:false,
            unique:true
        },
        mbl:
        {
            type:DataTypes.STRING,
            allowNull:false,
            unique:true
        },
        pan:
        {
            type:DataTypes.STRING,
            unique:true,
            allowNull:false
        },
        password:
        {
            type:DataTypes.STRING,
            allowNull:false
        },
        role:
        {
            type:DataTypes.ENUM("investor","admin"),
            defaultValue:"investor"
            
        },
        isActive:
        {
            type:DataTypes.BOOLEAN,
            defaultValue:true
        }
    },
    {
        tableName:"user_data",
        timestamps:true
    });

const User = _User as ModelCtor<Model<UserAttributes> & UserAttributes>;
export default User;


