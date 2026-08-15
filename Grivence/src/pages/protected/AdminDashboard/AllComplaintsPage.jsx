import { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../../../config/api";

const AllComplaintsPage = () => {

  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");

  const departments = {
    1: "Graffiti",
    2: "Trash",
    3: "Infrastructure",
    4: "Lighting",
    5: "Vegetation",
    6: "Traffic",
    7: "Safety",
    8: "Noise",
    9: "Water",
    10: "Other",
  };

  useEffect(() => {

    const fetchComplaints = async () => {

      try {

        const token =
          localStorage.getItem("token");

        const user =
          JSON.parse(localStorage.getItem("user"));

        let url =
          `${API}/complaints`;

        if (
          user.role !== "SUPERADMIN" &&
          user.departmentId
        ) {
          url += `?departmentId=${user.departmentId}`;
        }

        const res = await axios.get(url, {

          headers: {
            Authorization: `Bearer ${token}`,
          },

        });

        setComplaints(res.data);

      } catch (error) {

        console.log(error);
      }
    };

    fetchComplaints();

  }, []);

  const handleStatusChange =
  async (id, newStatus) => {

    try {

      const token =
        localStorage.getItem("token");

      await axios.put(

        `${API}/complaints/${id}/status`,

        {
          status: newStatus,
        },

        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }

      );

      // update UI instantly
      setComplaints((prev) =>

        prev.map((complaint) =>

          complaint.complaintId === id

            ? {
                ...complaint,
                status: newStatus,
              }

            : complaint
        )
      );

    } catch (error) {

      console.log(error);
    }
};

  const filteredComplaints =
    complaints.filter((complaint) => {

      if (!search) return true;

      const text =
        `${complaint.title} ${complaint.status}`
          .toLowerCase();

      return text.includes(
        search.toLowerCase()
      );

    });

  return (

    <div
      style={{
        padding: "30px",
        background: "#f8fafc",
        minHeight: "100vh",
      }}
    >

      <h1
        style={{
          marginBottom: "25px",
        }}
      >
        All Complaints
      </h1>

      <input
        type="text"
        placeholder="🔍 Search complaints..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
        style={{
          padding: "12px",
          width: "320px",
          borderRadius: "10px",
          border: "1px solid #d1d5db",
          marginBottom: "25px",
          outline: "none",
        }}
      />

      <div
        style={{
          background: "white",
          borderRadius: "16px",
          padding: "20px",
          overflowX: "auto",
          boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
        }}
      >

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
          }}
        >

          <thead>

            <tr
              style={{
                background: "#eff6ff",
              }}
            >

              <th style={thStyle}>ID</th>

              <th style={thStyle}>Title</th>

              <th style={thStyle}>Status</th>

              <th style={thStyle}>Department</th>

              <th style={thStyle}>Created</th>

            </tr>

          </thead>

          <tbody>

            {filteredComplaints.map((complaint) => (

              <tr key={complaint.complaintId}>

                <td style={tdStyle}>
                  {complaint.complaintId}
                </td>

                <td style={tdStyle}>
                  {complaint.title}
                </td>

          <td style={tdStyle}>

  <select

    value={complaint.status}

    onChange={(e) =>
      handleStatusChange(
        complaint.complaintId,
        e.target.value
      )
    }

    style={{
      padding: "8px 12px",
      borderRadius: "10px",
      border: "none",
      fontWeight: "600",

      ...getStatusStyle(
        complaint.status
      ),
    }}
  >

    <option value="PENDING">
      PENDING
    </option>

    <option value="IN_PROGRESS">
      IN PROGRESS
    </option>

    <option value="RESOLVED">
      RESOLVED
    </option>

  </select>

</td>

                <td style={tdStyle}>
                  {
                    departments[
                      complaint.departmentId
                    ] || "-"
                  }
                </td>

                <td style={tdStyle}>
                  {
                    new Date(
                      complaint.created_at
                    ).toLocaleDateString()
                  }
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  );
};

const getStatusStyle = (status) => {

  switch (status) {

    case "PENDING":
      return {
        background: "#fef3c7",
        color: "#92400e",
      };

    case "IN_PROGRESS":
      return {
        background: "#dbeafe",
        color: "#1e40af",
      };

    case "RESOLVED":
      return {
        background: "#dcfce7",
        color: "#166534",
      };

    default:
      return {
        background: "#f3f4f6",
        color: "#111827",
      };
  }
};

const thStyle = {
  padding: "14px",
  textAlign: "left",
  borderBottom: "1px solid #d1d5db",
};

const tdStyle = {
  padding: "14px",
  borderBottom: "1px solid #e5e7eb",
};

export default AllComplaintsPage;