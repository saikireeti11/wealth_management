import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import sequelize from "./src/db/index";
import MutualFund from "./src/models/mf.model";
import MFHolding from "./src/models/mfHolding.model";
import MFTransaction from "./src/models/mfTransaction.model";
import mf_router from "./src/routes/mf.route";
dotenv.config();

const port = process.env.PORT || 8002;

const app = express();

app.use(cors());

app.use(express.json());

app.use("/api/v1/mutualfund", mf_router);
const startServer = async () => {

  try {

    await sequelize.authenticate();

    console.log("Stocks DB connected");

    // alter:true adds missing columns to existing tables
    await sequelize.sync({ alter: true });

    console.log("Stocks DB synced");

  } catch (error) {

    console.log(error);
  }
};

startServer();
app.get("/", (req, res) => {
    res.send("mutual fund server is running");
});

app.listen(port, () => {
    console.log("server is running on", port);
});