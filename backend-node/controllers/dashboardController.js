const Connection = require("../models/Connection");
const Status = require("../models/Status");

const getMonthlyStatistics = async (req, res) => {
  try {
    const selectedStatus = req.query.status;

    const matchStage = {};

    // Filter by status when a status is selected
    if (selectedStatus) {
      const statusDocument = await Status.findOne({
        Status_Name: selectedStatus
      });

      if (!statusDocument) {
        return res.status(400).json({
          message: "Invalid connection status"
        });
      }

      matchStage.Status = statusDocument._id;
    }

    const statistics = await Connection.aggregate([
      {
        $match: matchStage
      },
      {
        $group: {
          _id: {
            year: { $year: "$Date_of_Application" },
            month: { $month: "$Date_of_Application" }
          },
          total_requests: { $sum: 1 }
        }
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1
        }
      }
    ]);

    const labels = statistics.map((item) => {
      const month = String(item._id.month).padStart(2, "0");
      return `${item._id.year}-${month}`;
    });

    const total_requests = statistics.map(
      (item) => item.total_requests
    );

    res.status(200).json({
      labels,
      total_requests
    });

  } catch (error) {
    console.error("Monthly statistics error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve monthly statistics"
    });
  }
};

module.exports = { getMonthlyStatistics };