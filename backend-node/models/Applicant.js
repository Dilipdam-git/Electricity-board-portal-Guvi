
const mongoose = require("mongoose");

const applicantSchema = new mongoose.Schema(
  {
    Applicant_Name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    Gender: {
      type: String,
      required: true,
      enum: ["Male", "Female"],
    },

    District: {
      type: String,
      required: true,
      maxlength: 100,
    },

    State: {
      type: String,
      required: true,
      maxlength: 100,
    },

    Pincode: {
      type: String,
      required: true,
    },

    Ownership: {
      type: String,
      required: true,
      enum: ["INDIVIDUAL", "JOINT"],
    },

    GovtID_Type: {
      type: String,
      required: true,
      enum: ["AADHAR", "VOTER_ID", "PAN", "PASSPORT"],
    },

    ID_Number: {
      type: String,
      required: true,
      maxlength: 100,
    },

    Category: {
      type: String,
      required: true,
      enum: ["Residential", "Commercial"],
    },
  },
  {
    timestamps: true,
  }
);

const Applicant = mongoose.model("Applicant", applicantSchema);

module.exports = Applicant;
