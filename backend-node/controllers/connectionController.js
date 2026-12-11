
const Connection = require("../models/Connection");
const Applicant = require("../models/Applicant");
const Status = require("../models/Status");
const getConnections = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = 20;
    const skip = (page - 1) * limit;

    const filter = {};

    // Search by original Django connection ID
    if (req.query.search) {
      const searchId = Number(req.query.search);

      if (Number.isInteger(searchId) && searchId > 0) {
        filter.Legacy_ID = searchId;
      } else {
        return res.status(200).json({
          data: [],
          total_pages: 0,
          current_page: page,
          total_records: 0
        });
      }
    }

    // Filter by application date
    if (req.query.start_date || req.query.end_date) {
      filter.Date_of_Application = {};

      if (req.query.start_date) {
        const startDate = new Date(`${req.query.start_date}T00:00:00.000Z`);

        if (Number.isNaN(startDate.getTime())) {
          return res.status(400).json({ message: "Invalid start date" });
        }

        filter.Date_of_Application.$gte = startDate;
      }

      if (req.query.end_date) {
        const endDate = new Date(`${req.query.end_date}T23:59:59.999Z`);

        if (Number.isNaN(endDate.getTime())) {
          return res.status(400).json({ message: "Invalid end date" });
        }

        filter.Date_of_Application.$lte = endDate;
      }
    }

    const totalRecords = await Connection.countDocuments(filter);

    const connections = await Connection.find(filter)
      .populate({
        path: "Applicant",
        select: "-ID_Number"
      })
      .populate("Status")
      .sort({ Legacy_ID: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Return a masked ID rather than exposing the full government ID
    const data = connections.map((connection) => {
      if (connection.Applicant) {
        connection.Applicant.ID_Number = "********";
      }

      return connection;
    });

    res.status(200).json({
      data,
      total_pages: Math.ceil(totalRecords / limit),
      current_page: page,
      total_records: totalRecords
    });
  } catch (error) {
    console.error("Get connections error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve connections"
    });
  }
};

const getConnectionById = async (req, res) => {
  try {
    const legacyId = Number(req.params.id);

    if (!Number.isInteger(legacyId) || legacyId <= 0) {
      return res.status(400).json({
        message: "Invalid connection ID"
      });
    }

    const connection = await Connection.findOne({
      Legacy_ID: legacyId
    })
      .populate("Applicant")
      .populate("Status")
      .lean();

    if (!connection) {
      return res.status(404).json({
        message: "Connection not found"
      });
    }

    // Mask government ID before sending the response
    if (connection.Applicant) {
      connection.Applicant.ID_Number = "********";
    }

    res.status(200).json({
      applicant: connection.Applicant,
      connection
    });

  } catch (error) {
    console.error("Get connection by ID error:", error.message);

    res.status(500).json({
      message: "Unable to retrieve connection"
    });
  }
};

const updateConnection = async (req, res) => {
  try {
    const legacyId = Number(req.params.id);

    if (!Number.isInteger(legacyId) || legacyId <= 0) {
      return res.status(400).json({
        message: "Invalid connection ID"
      });
    }

    const { applicant, connection } = req.body;

    if (!applicant || !connection) {
      return res.status(400).json({
        message: "Applicant and connection details are required"
      });
    }
// Validate load applied
if (
  connection.Load_Applied !== undefined &&
  (
    !Number.isFinite(Number(connection.Load_Applied)) ||
    Number(connection.Load_Applied) < 1 ||
    Number(connection.Load_Applied) > 200
  )
) {
  return res.status(400).json({
    message: "Load applied must be between 1 and 200"
  });
}

// Validate status
if (connection.Status !== undefined) {
  const validStatus = await Status.findById(connection.Status);

  if (!validStatus) {
    return res.status(400).json({
      message: "Invalid connection status"
    });
  }
}
    const existingConnection = await Connection.findOne({
      Legacy_ID: legacyId
    });

    if (!existingConnection) {
      return res.status(404).json({
        message: "Connection not found"
      });
    }

    const existingApplicant = await Applicant.findById(
      existingConnection.Applicant
    );

    if (!existingApplicant) {
      return res.status(404).json({
        message: "Applicant not found"
      });
    }

    // Update only permitted applicant fields
    const applicantFields = [
      "Applicant_Name",
      "Gender",
      "District",
      "State",
      "Pincode",
      "Ownership",
      "Category"
    ];

    applicantFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(applicant, field)) {
        existingApplicant[field] = applicant[field];
      }
    });

    // Government ID fields are deliberately excluded
    await existingApplicant.save();

    // Update permitted connection fields
    const connectionFields = [
      "Load_Applied",
      "Date_of_Approval",
      "Status",
      "Reviewer_ID",
      "Reviewer_Name",
      "Reviewer_Comments"
    ];

    connectionFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(connection, field)) {
        existingConnection[field] = connection[field];
      }
    });

    // Set modification date automatically
    existingConnection.Modified_Date = new Date();

    await existingConnection.save();

    const updatedConnection = await Connection.findById(
      existingConnection._id
    )
      .populate({
        path: "Applicant",
        select: "-ID_Number"
      })
      .populate("Status")
      .lean();

    if (updatedConnection.Applicant) {
      updatedConnection.Applicant.ID_Number = "********";
    }

    res.status(200).json({
      message: "Connection updated successfully",
      applicant: updatedConnection.Applicant,
      connection: updatedConnection
    });

  } catch (error) {
    console.error("Update connection error:", error.message);

    res.status(400).json({
      message: error.message || "Unable to update connection"
    });
  }
};


module.exports = { getConnections, getConnectionById, updateConnection };