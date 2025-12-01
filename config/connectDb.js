const mongoose = require('mongoose');
require('colors');

const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL); // matches your .env
    console.log(`✅ MongoDB Connected: ${mongoose.connection.host}`.bgCyan.white);
  } catch (error) {
    console.log(`${error}`.bgRed);
    process.exit(1);
  }
};

module.exports = connectDb;
