
import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Row, Col, Form, Button, Container } from "react-bootstrap";
import Messages from "../Messages";
//import axios from "axios";
import api from "../../api/axiosConfig";
function EditApplicant() {
  const { id } = useParams();

  const [applicantData, setApplicantData] = useState({});
  const [connectionData, setConnectionData] = useState({});
  const [statuses, setStatuses] = useState([]);

  const [message, setMessage] = useState("");
  const [messageVariant, setMessageVariant] = useState("info");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Read authentication information from sessionStorage
  const getAuthConfig = () => {
    const userData = JSON.parse(
      sessionStorage.getItem("userData") || "null"
    );

    if (!userData?.token) {
      throw new Error("Please login to continue.");
    }

    return {
      headers: {
        Authorization: `Bearer ${userData.token}`,
      },
    };
  };

  // Fetch applicant, connection and status details
  useEffect(() => {
    const fetchApplicantData = async () => {
      try {
        setLoading(true);
        setMessage("");

        const config = getAuthConfig();

        const [connectionResponse, statusResponse] = await Promise.all([
          api.get(`/api/connections/${id}`, config),
          api.get("/api/statuses", config),
        ]);

        const data = connectionResponse.data;

        setApplicantData(data.applicant);

        setConnectionData({
          ...data.connection,
          Status: data.connection.Status?._id || "",
          Date_of_Application:
            data.connection.Date_of_Application?.slice(0, 10) || "",
          Date_of_Approval:
            data.connection.Date_of_Approval?.slice(0, 10) || "",
        });

        setStatuses(statusResponse.data);
      } catch (error) {
        console.error(
          "Error fetching applicant:",
          error.response?.data || error.message
        );

        setMessage(
          error.response?.data?.message ||
            error.message ||
            "Unable to retrieve applicant details"
        );

        setMessageVariant("danger");
      } finally {
        setLoading(false);
      }
    };

    fetchApplicantData();
  }, [id]);

  // Handle applicant fields
  const handleApplicantChange = (e) => {
    const { name, value } = e.target;

    setApplicantData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle connection fields
  const handleConnectionChange = (e) => {
    const { name, value } = e.target;

    setConnectionData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update applicant and connection
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      Number(connectionData.Load_Applied) < 1 ||
      Number(connectionData.Load_Applied) > 200
    ) {
      setMessage("Load Applied must be between 1 and 200");
      setMessageVariant("danger");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const config = getAuthConfig();

      const response = await api.put(
        `/api/connections/${id}`,
        {
          applicant: applicantData,
          connection: connectionData,
        },
        config
      );

      const data = response.data;

      setApplicantData(data.applicant);

      setConnectionData((previous) => ({
        ...previous,
        ...data.connection,
        Status: data.connection.Status?._id || "",
        Date_of_Application:
          data.connection.Date_of_Application?.slice(0, 10) || "",
        Date_of_Approval:
          data.connection.Date_of_Approval?.slice(0, 10) || "",
      }));

      setMessage(
        data.message ||
          "Applicant/Connection details updated successfully"
      );

      setMessageVariant("success");
    } catch (error) {
      console.error(
        "Error updating applicant:",
        error.response?.data || error.message
      );

      setMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to update applicant details"
      );

      setMessageVariant("danger");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Container className="mt-4">
        Loading applicant details...
      </Container>
    );
  }

  return (
    <Container>
      <div className="row">
        <div className="col-md-3">
          <Link to="/" className="btn btn-dark my-1">
            Go Back
          </Link>
        </div>
      </div>

      <hr />

      <h5>Edit Applicant Or Connection Details</h5>

      <hr />

      {message && (
        <Messages variant={messageVariant}>
          {message}
        </Messages>
      )}

      <Form onSubmit={handleSubmit}>
        <Row>
          <Col md={6}>
            <Form.Group controlId="Applicant_Name">
              <Form.Label>Name</Form.Label>
              <Form.Control
                type="text"
                name="Applicant_Name"
                value={applicantData.Applicant_Name || ""}
                onChange={handleApplicantChange}
                required
              />
            </Form.Group>

            <Form.Group controlId="Gender">
              <Form.Label>Gender</Form.Label>
              <Form.Control
                as="select"
                name="Gender"
                value={applicantData.Gender || ""}
                onChange={handleApplicantChange}
                required
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </Form.Control>
            </Form.Group>

            <Form.Group controlId="District">
              <Form.Label>District</Form.Label>
              <Form.Control
                type="text"
                name="District"
                value={applicantData.District || ""}
                onChange={handleApplicantChange}
                required
              />
            </Form.Group>

            <Form.Group controlId="State">
              <Form.Label>State</Form.Label>
              <Form.Control
                type="text"
                name="State"
                value={applicantData.State || ""}
                onChange={handleApplicantChange}
                required
              />
            </Form.Group>

            <Form.Group controlId="Pincode">
              <Form.Label>Pincode</Form.Label>
              <Form.Control
                type="text"
                name="Pincode"
                value={applicantData.Pincode || ""}
                onChange={handleApplicantChange}
                required
              />
            </Form.Group>

            <Form.Group controlId="Ownership">
              <Form.Label>Ownership</Form.Label>
              <Form.Control
                as="select"
                name="Ownership"
                value={applicantData.Ownership || ""}
                onChange={handleApplicantChange}
                required
              >
                <option value="INDIVIDUAL">Individual</option>
                <option value="JOINT">Joint</option>
              </Form.Control>
            </Form.Group>

            <Form.Group controlId="GovtID_Type">
              <Form.Label>Government ID Type</Form.Label>
              <Form.Control
                type="text"
                value={applicantData.GovtID_Type || ""}
                disabled
              />
            </Form.Group>

            <Form.Group controlId="ID_Number">
              <Form.Label>Government ID Number</Form.Label>
              <Form.Control
                type="text"
                value={applicantData.ID_Number || ""}
                disabled
              />
            </Form.Group>
          </Col>

          <Col md={6}>
            <Form.Group controlId="Category">
              <Form.Label>Category</Form.Label>
              <Form.Control
                as="select"
                name="Category"
                value={applicantData.Category || ""}
                onChange={handleApplicantChange}
                required
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
              </Form.Control>
            </Form.Group>

            <Form.Group controlId="Load_Applied">
              <Form.Label>Load Applied</Form.Label>
              <Form.Control
                type="number"
                name="Load_Applied"
                value={connectionData.Load_Applied ?? ""}
                onChange={handleConnectionChange}
                min="1"
                max="200"
                required
              />
            </Form.Group>

            <Form.Group controlId="Date_of_Application">
              <Form.Label>Date of Application</Form.Label>
              <Form.Control
                type="date"
                value={connectionData.Date_of_Application || ""}
                disabled
              />
            </Form.Group>

            <Form.Group controlId="Date_of_Approval">
              <Form.Label>Date of Approval</Form.Label>
              <Form.Control
                type="date"
                name="Date_of_Approval"
                value={connectionData.Date_of_Approval || ""}
                onChange={handleConnectionChange}
              />
            </Form.Group>

            <Form.Group controlId="Status">
              <Form.Label>Status</Form.Label>
              <Form.Control
                as="select"
                name="Status"
                value={connectionData.Status || ""}
                onChange={handleConnectionChange}
                required
              >
                <option value="">Select Status</option>

                {statuses.map((status) => (
                  <option key={status._id} value={status._id}>
                    {status.Status_Name}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>

            <Form.Group controlId="Reviewer_ID">
              <Form.Label>Reviewer ID</Form.Label>
              <Form.Control
                type="number"
                name="Reviewer_ID"
                value={connectionData.Reviewer_ID ?? ""}
                onChange={handleConnectionChange}
                required
              />
            </Form.Group>

            <Form.Group controlId="Reviewer_Name">
              <Form.Label>Reviewer Name</Form.Label>
              <Form.Control
                type="text"
                name="Reviewer_Name"
                value={connectionData.Reviewer_Name || ""}
                onChange={handleConnectionChange}
                required
              />
            </Form.Group>

            <Form.Group controlId="Reviewer_Comments">
              <Form.Label>Reviewer Comments</Form.Label>
              <Form.Control
                as="select"
                name="Reviewer_Comments"
                value={connectionData.Reviewer_Comments || ""}
                onChange={handleConnectionChange}
                required
              >
                <option value="Installation pending">
                  Installation pending
                </option>

                <option value="Documents verification in progress">
                  Documents verification in progress
                </option>

                <option value="Installation completed">
                  Installation completed
                </option>

                <option value="KYC failed">
                  KYC failed
                </option>
              </Form.Control>
            </Form.Group>
          </Col>
        </Row>

        <Button
          variant="primary"
          className="mt-3"
          type="submit"
          disabled={saving}
        >
          {saving ? "Updating..." : "Update"}
        </Button>

        <br />
        <br />
        <br />
      </Form>
    </Container>
  );
}

export default EditApplicant;
