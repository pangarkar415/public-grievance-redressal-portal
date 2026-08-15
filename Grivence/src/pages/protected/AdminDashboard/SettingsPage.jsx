import { useEffect, useState } from "react";
import { API } from "../../../config/api";

const SettingsPage = () => {

  const [user, setUser] = useState(null);
  const [fullName, setFullName] =
  useState("");

const [email, setEmail] =
  useState("");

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

    const storedUser =
      JSON.parse(
        localStorage.getItem("user")
      );

    setUser(storedUser);
    setFullName(
  storedUser.fullName || ""
);

setEmail(
  storedUser.email || ""
);

  }, []);
  const handleSave =
  async () => {

    try {

      const token =
        localStorage.getItem("token");

      const res = await fetch(

        `${API}/users/update-profile/${user.userId}`,

        {

          method: "PUT",

          headers: {
            "Content-Type":
              "application/json",

            Authorization:
              `Bearer ${token}`,
          },

          body: JSON.stringify({
            fullName,
            email,
          }),
        }
      );

      const data =
        await res.json();

      if (res.ok) {

        localStorage.setItem(
          "user",
          JSON.stringify(data.user)
        );

        setUser(data.user);

        alert(
          "Profile updated successfully"
        );

      } else {

        alert(data.message);
      }

    } catch (error) {

      console.error(error);

      alert("Update failed");
    }
};

  if (!user) {
    return <h2>Loading...</h2>;
  }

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
          marginBottom: "15px",
        }}
      >
        Settings
      </h1>
      <h2
  style={{
    marginBottom: "25px",
    color: "#1e293b",
  }}
>
  Profile Information
</h2>

      <div
        style={{
          background: "white",
          padding: "30px",
          borderRadius: "16px",
          maxWidth: "600px",
          boxShadow:
            "0 4px 12px rgba(0,0,0,0.08)",
        }}
      >

        <div style={itemStyle}>

  <strong>Name:</strong>

  <input
    type="text"
    value={fullName}
    onChange={(e) =>
      setFullName(e.target.value)
    }
    style={inputStyle}
  />

</div>

        <div style={itemStyle}>

  <strong>Email:</strong>

  <input
    type="email"
    value={email}
    onChange={(e) =>
      setEmail(e.target.value)
    }
    style={inputStyle}
  />

</div>

        <div style={itemStyle}>
          <strong>Role:</strong>
          <span>{user.role}</span>
        </div>

        <div style={itemStyle}>
          <strong>Department:</strong>

          <span>
            {
              departments[user.departmentId]
              || "-"
            }
          </span>
        </div>
        <button
  onClick={handleSave}
  style={buttonStyle}
>
  Save Changes
</button>


      </div>
      
    </div>
  );
};

const itemStyle = {
  display: "flex",
  justifyContent: "space-between",
  padding: "16px 0",
  borderBottom: "1px solid #e5e7eb",
};
const inputStyle = {
  padding: "10px",
  width: "250px",
  borderRadius: "8px",
  border: "1px solid #d1d5db",
};

const buttonStyle = {
  marginTop: "25px",
  padding: "12px 20px",
  background: "#2563eb",
  color: "white",
  border: "none",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: "600",
};

export default SettingsPage;