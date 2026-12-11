
const fs = require("fs");
const csv = require("csv-parser");

const filePath = "scripts/electricity_board_case_study.csv";

let count = 0;

fs.createReadStream(filePath)
  .pipe(csv())
  .on("headers", (headers) => {
    console.log("CSV Headers:");
    console.log(headers);
  })
  .on("data", (row) => {
    if (count < 3) {
      console.log(`Sample row ${count + 1}:`);
      console.log(row);
    }
    count++;
  })
  .on("end", () => {
    console.log("Total CSV records:", count);
  })
  .on("error", (error) => {
    console.error("CSV inspection error:", error.message);
  });
