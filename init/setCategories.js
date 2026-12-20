require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("../models/listing");

const MONGO_URL = process.env.ATLASDB_URL;

const CATEGORIES = [
  "Trending",
  "Rooms",
  "Iconic Cities",
  "Mountains",
  "Castles",
  "Amazing Pools",
  "Camping",
  "Farms",
  "Arctic",
];


const RULES = [
  { category: "Mountains", words: ["mountain", "hill", "peak", "alpine", "valley"] },
  { category: "Castles", words: ["castle", "palace", "fort"] },
  { category: "Amazing Pools", words: ["pool", "infinity", "villa", "resort"] },
  { category: "Camping", words: ["camp", "tent", "cabin", "forest", "woods"] },
  { category: "Farms", words: ["farm", "barn", "ranch", "countryside"] },
  { category: "Arctic", words: ["arctic", "snow", "igloo", "glacier", "ice"] },
  { category: "Iconic Cities", words: ["city", "downtown", "loft", "apartment", "tokyo", "paris", "nyc"] },
  { category: "Rooms", words: ["room", "studio", "suite"] },
];

function pickCategory(listing, index) {
  const haystack = `${listing.title || ""} ${listing.location || ""} ${listing.country || ""}`.toLowerCase();

  for (const rule of RULES) {
    if (rule.words.some((w) => haystack.includes(w))) {
      return rule.category;
    }
  }

  return CATEGORIES[index % CATEGORIES.length];
}

async function main() {
  await mongoose.connect(MONGO_URL);

  const listings = await Listing.find({});
  let updated = 0;

  for (let i = 0; i < listings.length; i++) {
    const listing = listings[i];
    const nextCategory = pickCategory(listing, i);

    await Listing.updateOne(
      { _id: listing._id },
      { $set: { category: nextCategory } }
    );
    updated++;
  }

  console.log(`Updated ${updated} listings.`);
  await mongoose.connection.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});