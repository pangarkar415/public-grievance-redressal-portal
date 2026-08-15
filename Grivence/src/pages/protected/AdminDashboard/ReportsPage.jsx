import { useEffect, useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { API } from "../../../config/api";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const COLORS = ["#facc15", "#60a5fa", "#4ade80"];

const ReportsPage = () => {

  const [data, setData] = useState([]);
  const [stats, setStats] = useState({});
  const [monthlyData, setMonthlyData] = useState([]);
  const [priorityComplaints, setPriorityComplaints] = useState([]);
  const downloadPDF = async () => {

  const button =
    document.getElementById("downloadBtn");

  button.style.display = "none";

  const input =
    document.getElementById("reportContent");

  const canvas =
    await html2canvas(input);

  const imgData =
    canvas.toDataURL("image/png");

  const pdf =
    new jsPDF("p", "mm", "a4");

  const pdfWidth =
    pdf.internal.pageSize.getWidth();

  const pdfHeight =
    (canvas.height * pdfWidth) /
    canvas.width;

  pdf.addImage(
    imgData,
    "PNG",
    0,
    0,
    pdfWidth,
    pdfHeight
  );

  button.style.display = "block";

  pdf.save("grievance-report.pdf");
};

  useEffect(() => {

    const fetchReports = async () => {

      try {

        const token = localStorage.getItem("token");
        const user = JSON.parse(localStorage.getItem("user"));
        const authHeader = { headers: { Authorization: `Bearer ${token}` } };

let url = `${API}/reports/stats`;

if (
  user.role !== "SUPERADMIN" &&
  user.departmentId
) {
  url += `?departmentId=${user.departmentId}`;
}

const res = await axios.get(url, authHeader);

        setStats(res.data);
        const monthlyRes = await axios.get(url.replace("stats", "monthly"), authHeader);

setMonthlyData(monthlyRes.data);
const priorityRes = await axios.get(
  url.replace("stats", "priority"),
  authHeader
);

setPriorityComplaints(priorityRes.data);

        setData([
          {
            name: "Pending",
            value: res.data.pending,
          },
          {
            name: "In Progress",
            value: res.data.inProgress,
          },
          {
            name: "Resolved",
            value: res.data.resolved,
          },
        ]);

      } catch (error) {
        console.log(error);
      }
    };

    fetchReports();

  }, []);

  return (
    
  <div
    id="reportContent"
    style={{
      padding: "30px",
      background: "#f8fafc",
      minHeight: "100vh",
    }}
  >

    <h1 style={{ marginBottom: "30px" }}>
      Reports Dashboard
    </h1>
    <button
     id="downloadBtn"
  onClick={downloadPDF}
  style={{
    background: "#2563eb",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "10px",
    cursor: "pointer",
    marginBottom: "25px",
    fontWeight: "600",
  }}
>
  📄 Download PDF
</button>

   

    {/* Statistics Cards */}

    <div
      style={{
        display: "flex",
        gap: "20px",
        marginBottom: "30px",
        flexWrap: "wrap",
      }}
    >

      <div
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "16px",
          width: "200px",
        }}
      >
        <h3>Total Complaints</h3>
        <h1>{stats.total}</h1>
      </div>

      <div
        style={{
          background: "#fef3c7",
          padding: "20px",
          borderRadius: "16px",
          width: "200px",
        }}
      >
        <h3>Pending</h3>
        <h1>{stats.pending}</h1>
      </div>

      <div
        style={{
          background: "#dbeafe",
          padding: "20px",
          borderRadius: "16px",
          width: "200px",
        }}
      >
        <h3>In Progress</h3>
        <h1>{stats.inProgress}</h1>
      </div>

      <div
        style={{
          background: "#dcfce7",
          padding: "20px",
          borderRadius: "16px",
          width: "200px",
        }}
      >
        <h3>Resolved</h3>
        <h1>{stats.resolved}</h1>
      </div>

    </div>
{/* Pie Chart */}

{/* Charts Section */}

<div
  style={{
    display: "flex",
    gap: "30px",
    flexWrap: "wrap",
    alignItems: "flex-start",
  }}
>

  {/* Pie Chart */}

  <div
    style={{
      background: "white",
      padding: "20px",
      borderRadius: "16px",
      flex: "1",
      minWidth: "450px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    }}
  >

    <h2 style={{ marginBottom: "20px" }}>
      Complaint Status Report
    </h2>

    <PieChart width={400} height={300}>

      <Pie
        data={data}
        cx="50%"
        cy="50%"
        outerRadius={100}
        dataKey="value"
        label
      >

        {data.map((entry, index) => (

          <Cell
            key={index}
            fill={COLORS[index % COLORS.length]}
          />

        ))}

      </Pie>

      <Tooltip />

      <Legend />

    </PieChart>

  </div>

  {/* Bar Graph */}

  <div
    style={{
      background: "white",
      padding: "20px",
      borderRadius: "16px",
      flex: "1",
      minWidth: "450px",
      boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    }}
  >

    <h2 style={{ marginBottom: "20px" }}>
      Monthly Complaint Trends
    </h2>

    <BarChart
      width={450}
      height={250}
      data={monthlyData}
    >

      <CartesianGrid strokeDasharray="3 3" />

      <XAxis dataKey="month" />

      <YAxis />

      <Tooltip />

      <Legend />

      <Bar
        dataKey="count"
        fill="#3b82f6"
        radius={[8, 8, 0, 0]}
      />

    </BarChart>

  </div>

</div>

   {/* Priority Complaints */}

<div
  style={{
    marginTop: "40px",
    background: "white",
    padding: "25px",
    borderRadius: "16px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  }}
>

  <h2
    style={{
      color: "#dc2626",
      marginBottom: "25px",
    }}
  >
    ⚠ High Priority Complaints
  </h2>

  {priorityComplaints.length === 0 ? (

    <p>No high priority complaints 🎉</p>

  ) : (

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "20px",
      }}
    >

      {priorityComplaints.map((item) => (

        <div
          key={item.complaint_id}
          style={{
            border: "1px solid #fecaca",
            background: "#fef2f2",
            padding: "18px",
            borderRadius: "14px",
          }}
        >

          <h3
            style={{
              marginBottom: "12px",
              color: "#991b1b",
            }}
          >
            {item.title}
          </h3>

          <p
            style={{
              marginBottom: "8px",
            }}
          >
            <strong>Status:</strong> {item.status}
          </p>

          <p
            style={{
              color: "#dc2626",
              fontWeight: "600",
            }}
          >
            Pending for {item.daysPending} days
          </p>

        </div>

      ))}

    </div>

  )}

</div>

</div>
);
};

export default ReportsPage;