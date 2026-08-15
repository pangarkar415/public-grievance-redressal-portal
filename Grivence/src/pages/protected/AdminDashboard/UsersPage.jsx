import { useEffect, useState } from "react";
import axios from "axios";
import { API } from "../../../config/api";

const UsersPage = () => {

  const [users, setUsers] = useState([]);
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

    const fetchUsers = async () => {

      try {

        const token =
          localStorage.getItem("token");

        const user =
          JSON.parse(localStorage.getItem("user"));

        let url =
          `${API}/users`;

        // department admin filter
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

        setUsers(res.data);

      } catch (error) {

        console.log(error);
      }
    };

    fetchUsers();

  }, []);

  const filteredUsers = users.filter((user) => {

    if (!search) return true;

    const fullName =
      user.fullName?.toLowerCase() || "";

    const email =
      user.email?.toLowerCase() || "";

    const role =
      user.role?.toLowerCase() || "";

    return (
      fullName.includes(search.toLowerCase()) ||
      email.includes(search.toLowerCase()) ||
      role.includes(search.toLowerCase())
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
          marginBottom: "30px",
        }}
      >
        Users Management
      </h1>

      <input
        type="text"
        placeholder="🔍 Search users..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
        style={{
          padding: "12px",
          width: "300px",
          borderRadius: "10px",
          border: "1px solid #d1d5db",
          marginBottom: "25px",
          outline: "none",
          fontSize: "15px",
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

              <th style={thStyle}>Name</th>

              <th style={thStyle}>Email</th>

              <th style={thStyle}>Role</th>

              <th style={thStyle}>Department</th>

            </tr>

          </thead>

          <tbody>

            {filteredUsers.map((user) => (

              <tr key={user.userId}>

                <td style={tdStyle}>
                  {user.userId}
                </td>

                <td style={tdStyle}>
                  {user.fullName}
                </td>

                <td style={tdStyle}>
                  {user.email}
                </td>

                <td style={tdStyle}>
                  {user.role}
                </td>

                <td style={tdStyle}>
                  {
                    departments[user.departmentId] || "-"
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

const thStyle = {
  padding: "14px",
  textAlign: "left",
  borderBottom: "1px solid #d1d5db",
};

const tdStyle = {
  padding: "14px",
  borderBottom: "1px solid #e5e7eb",
};

export default UsersPage;