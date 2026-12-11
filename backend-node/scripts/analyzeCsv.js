
const fs = require("fs");
const csv = require("csv-parser");

const filePath = "scripts/electricity_board_case_study.csv";

const applicantFields = [
  "Applicant_Name",
  "Gender",
  "District",
  "State",
  "Pincode",
  "Ownership",
  "GovtID_Type",
  "ID_Number",
  "Category"
];

const requiredFields = [
  "ID",
  ...applicantFields,
  "Load_Applied",
  "Date_of_Application",
  "Status",
  "Reviewer_ID",
  "Reviewer_Name",
  "Reviewer_Comments"
];

const validValues = {
  Gender: ["Male", "Female"],
  Ownership: ["INDIVIDUAL", "JOINT"],
  GovtID_Type: ["AADHAR", "VOTER_ID", "PAN", "PASSPORT"],
  Category: ["Residential", "Commercial"],
  Status: [
    "Connection Released",
    "Approved",
    "Pending",
    "Rejected"
  ],
  Reviewer_Comments: [
    "Installation pending",
    "Documents verification in progress",
    "Installation completed",
    "KYC failed"
  ]
};

const isValidDate = (value) => {
  if (!value || !value.trim()) return true;

  const match = value.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (!match) return false;

  const [, day, month, year] = match;
  const date = new Date(Date.UTC(
    Number(year),
    Number(month) - 1,
    Number(day)
  ));

  return (
    date.getUTCDate() === Number(day) &&
    date.getUTCMonth() === Number(month) - 1 &&
    date.getUTCFullYear() === Number(year)
  );
};

const analyzeCsv = async () => {
  const rows = [];

  try {
    await new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (row) => rows.push(row))
        .on("end", resolve)
        .on("error", reject);
    });

    const connectionIds = new Set();
    const duplicateIds = [];
    const applicantKeys = new Set();
    const invalidRows = [];

    rows.forEach((row, index) => {
      const rowNumber = index + 2;

      // Check duplicate connection IDs
      const id = row.ID?.trim();

      if (connectionIds.has(id)) {
        duplicateIds.push(id);
      } else {
        connectionIds.add(id);
      }

      // Match applicants using all applicant fields
      const applicantKey = JSON.stringify(
        applicantFields.map((field) => row[field]?.trim() || "")
      );

      applicantKeys.add(applicantKey);

      // Check required fields
      const missing = requiredFields.filter(
        (field) => !row[field]?.trim()
      );

      // Check allowed values
      const invalidEnums = Object.entries(validValues)
        .filter(([field, allowed]) =>
          !allowed.includes(row[field]?.trim())
        )
        .map(([field]) => field);

      // Check numeric fields
      const invalidNumbers = [];

      if (!Number.isInteger(Number(row.ID)) || Number(row.ID) <= 0) {
        invalidNumbers.push("ID");
      }

      if (
        !Number.isFinite(Number(row.Load_Applied)) ||
        Number(row.Load_Applied) < 1 ||
        Number(row.Load_Applied) > 200
      ) {
        invalidNumbers.push("Load_Applied");
      }

      if (
        !Number.isInteger(Number(row.Reviewer_ID)) ||
        Number(row.Reviewer_ID) <= 0
      ) {
        invalidNumbers.push("Reviewer_ID");
      }

      // Check dates; approval date may be blank
      const invalidDates = [
        "Date_of_Application",
        "Date_of_Approval",
        "Modified_Date"
      ].filter((field) => !isValidDate(row[field]));

      if (
        missing.length ||
        invalidEnums.length ||
        invalidNumbers.length ||
        invalidDates.length
      ) {
        invalidRows.push({
          row: rowNumber,
          id,
          missing,
          invalidEnums,
          invalidNumbers,
          invalidDates
        });
      }
    });

    console.log("\n===== CSV ANALYSIS =====");
    console.log("Total connection records:", rows.length);
    console.log("Unique connection IDs:", connectionIds.size);
    console.log("Unique applicant combinations:", applicantKeys.size);
    console.log("Duplicate connection IDs:", duplicateIds.length);
    console.log("Rows with validation issues:", invalidRows.length);

    if (duplicateIds.length) {
      console.log("\nDuplicate IDs:", duplicateIds);
    }

    if (invalidRows.length) {
      console.log("\nRows requiring attention:");
      console.dir(invalidRows, { depth: null });
    }

    console.log("\n===== ANALYSIS COMPLETED =====");
  } catch (error) {
    console.error("CSV analysis failed:", error.message);
  }
};

analyzeCsv();
