const mongoose = require("mongoose");
const initData = require("./data");
const Listing = require("../models/listing");

const MONGO_URL = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";
const OWNER_ID = process.env.OWNER_ID || "6ac2a408d66961d9137d68ec";

async function main() {
  await mongoose.connect(MONGO_URL);
  console.log("connected to DB");

  await Listing.deleteMany({});
  initData.data = initData.data.map((obj) => ({
    ...obj,
    owner: OWNER_ID,
    geometry: obj.geometry || {
      type: "Point",
      coordinates: [77.209, 28.6139], 
    },
  }));

  await Listing.insertMany(initData.data);
  console.log("data was initialized");

  await mongoose.connection.close();
};

main().catch((err) => {
  console.log(err);
  process.exit(1);
});