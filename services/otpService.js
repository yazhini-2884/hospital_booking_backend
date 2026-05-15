const express = require("express");
const app = express();
require("dotenv").config();

//const { poolPromise } = require("./config/db");

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

module.exports = { generateOTP };