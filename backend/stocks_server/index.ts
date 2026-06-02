import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import stock_route from "./src/routes/stock.route";
import sequelize from "./src/db/index";
import Stock from "./src/models/stocks.model";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 8001;


app.use("/api/v1/stocks", stock_route);
/*==================== DATABASE ====================*/

const startServer = async () => {

  try {

    await sequelize.authenticate();

    console.log("Stocks DB connected");

    await sequelize.sync();

    console.log("Stocks DB synced");

  } catch (error) {

    console.log(error);
  }
};

startServer();

/*==================== HEALTH CHECK ====================*/

app.get("/", (req, res) => {

  res.send("stocks service running");
});

/*==================== SERVER ====================*/

app.listen(PORT, () => {

  console.log(`stocks service running on ${PORT}`);
});
