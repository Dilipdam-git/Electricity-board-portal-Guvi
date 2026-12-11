const Status = require("../models/Status");

const getStatuses = async (req, res) => {
  try {
    const statuses = await Status.find()
      .sort({ Status_Name: 1 })
      .lean();

    res.status(200).json(statuses);

  } catch (error) {
    console.error("Get statuses error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve statuses"
    });
  }
};

module.exports = { getStatuses };