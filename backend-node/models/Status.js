
const mongoose = require("mongoose");

const statusSchema = new mongoose.Schema(
  {
    Status_Name: {
      type: String,
      required: true,
      enum: [
        "Connection Released",
        "Approved",
        "Pending",
        "Rejected",
      ],
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

const Status = mongoose.model("Status", statusSchema);

module.exports = Status;
