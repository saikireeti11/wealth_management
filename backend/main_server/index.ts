import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { DataTypes } from "sequelize";

import investor_route from "./src/routes/investor.route";
import admin_route from "./src/routes/admin.route";
import holdings_route from "./src/routes/holdings.route";

import InvestorAuditLog from "./src/models/investorAuditLog.model";

import sequelize from "./src/db/index";

dotenv.config();

const port = process.env.PORT || 8000;

const app = express();

app.use(cors());
app.use(express.json());

/*==================== ROUTES ====================*/

app.use("/api/v1/investor", investor_route);

app.use("/api/v1/admin", admin_route);

app.use("/api/v1/holdings", holdings_route);

/*==================== DATABASE CONNECTION ====================*/

const startserver = async () => {

  try {

    await sequelize.authenticate();

    console.log("Database connected successfully");

    await sequelize.sync();

    const queryInterface = sequelize.getQueryInterface();
    const stockHoldingsTable = await queryInterface.describeTable(
      "stock_holdings"
    );

    if (!stockHoldingsTable.investor_pan) {
      await queryInterface.addColumn(
        "stock_holdings",
        "investor_pan",
        {
          type: DataTypes.STRING,
          allowNull: true,
        }
      );
    }

    console.log("Database synced");

  } catch (error) {

    console.log(error);
  }
};

startserver();

/*==================== HEALTH CHECK ====================*/

app.get("/", (req, res) => {
  res.send("hello main server running");
});

/*==================== SERVER ====================*/

app.listen(port, () => {
  console.log("server running on port", port);
});
