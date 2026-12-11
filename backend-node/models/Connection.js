
const mongoose = require("mongoose");

const connectionSchema = new mongoose.Schema(
  {
   Legacy_ID: {
  type: Number,
  required: true,
  unique: true,
}, 
      Applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Applicant",
      required: true,
    },

    Load_Applied: {
      type: Number,
      required: true,
      min: 1,
      max: 200,
    },

    Date_of_Application: {
      type: Date,
      required: true,
    },

    Date_of_Approval: {
      type: Date,
      default: null,
    },

    Modified_Date: {
      type: Date,
      default: null,
    },

    Status: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Status",
      required: true,
    },

    Reviewer_ID: {
      type: Number,
      required: true,
    },

    Reviewer_Name: {
      type: String,
      required: true,
      maxlength: 100,
    },

    Reviewer_Comments: {
      type: String,
      required: true,
      enum: [
        "Installation pending",
        "Documents verification in progress",
        "Installation completed",
        "KYC failed",
      ],
    },
  },
  {
    timestamps: true,
  }
);

const Connection = mongoose.model("Connection", connectionSchema);

module.exports = Connection;
