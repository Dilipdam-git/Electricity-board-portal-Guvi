
const fs = require("fs");
const csv = require("csv-parser");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("../config/db");
const Applicant = require("../models/Applicant");
const Status = require("../models/Status");
const Connection = require("../models/Connection");

const filePath = "scripts/electricity_board_case_study.csv";

const parseDate = (value) => {
  if (!value || !value.trim()) return null;

  const [day, month, year] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCDate() !== day ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCFullYear() !== year
  ) {
    throw new Error(`Invalid date: ${value}`);
  }

  return date;
};

const importData = async () => {
  try {
    await connectDB();

    // Read CSV records
    const rows = [];

    await new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (row) => rows.push(row))
        .on("end", resolve)
        .on("error", reject);
    });

    console.log("CSV records found:", rows.length);

    // Create or retrieve status records
    const statusNames = [
      "Connection Released",
      "Approved",
      "Pending",
      "Rejected"
    ];

    const statusMap = {};

    for (const name of statusNames) {
      const status = await Status.findOneAndUpdate(
        { Status_Name: name },
        { $setOnInsert: { Status_Name: name } },
        {
  upsert: true,
  returnDocument: "after",
  runValidators: true
}
      );

      statusMap[name] = status._id;
    }

    let imported = 0;
    let skipped = 0;

    for (const row of rows) {
      const legacyId = Number(row.ID);

      // Prevent duplicate connection imports
      const existingConnection = await Connection.findOne({
        Legacy_ID: legacyId
      });

      if (existingConnection) {
        skipped++;
        continue;
      }

      // Match applicants using all original applicant fields
      const applicantData = {
        Applicant_Name: row.Applicant_Name.trim(),
        Gender: row.Gender.trim(),
        District: row.District.trim(),
        State: row.State.trim(),
        Pincode: row.Pincode.trim(),
        Ownership: row.Ownership.trim(),
        GovtID_Type: row.GovtID_Type.trim(),
        ID_Number: row.ID_Number.trim(),
        Category: row.Category.trim()
      };

      const applicant = await Applicant.findOneAndUpdate(
        applicantData,
        { $setOnInsert: applicantData },
        {
          upsert: true,
          new: true,
          runValidators: true
        }
      );

      const statusId = statusMap[row.Status.trim()];

      if (!statusId) {
        throw new Error(`Unknown status for CSV ID ${legacyId}`);
      }

      // Create connection
      await Connection.create({
        Legacy_ID: legacyId,
        Applicant: applicant._id,
        Load_Applied: Number(row.Load_Applied),
        Date_of_Application: parseDate(row.Date_of_Application),
        Date_of_Approval: parseDate(row.Date_of_Approval),
        Modified_Date: parseDate(row.Modified_Date),
        Status: statusId,
        Reviewer_ID: Number(row.Reviewer_ID),
        Reviewer_Name: row.Reviewer_Name.trim(),
        Reviewer_Comments: row.Reviewer_Comments.trim()
      });

      imported++;

      if (imported % 100 === 0) {
        console.log(`Imported ${imported} connections`);
      }
    }

    console.log("\n===== MIGRATION COMPLETED =====");
    console.log("New connections:", imported);
    console.log("Skipped connections:", skipped);
    console.log(
      "Total connections in database:",
      await Connection.countDocuments()
    );
    console.log(
      "Total applicants in database:",
      await Applicant.countDocuments()
    );
    console.log(
      "Total statuses in database:",
      await Status.countDocuments()
    );

  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

importData();
