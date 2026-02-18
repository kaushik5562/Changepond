import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Auth() {

  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async () => {

    if (!username || !password) {
      alert("Please fill all fields");
      return;
    }

    if (isLogin) {

      // ---- LOGIN ----
      const res = await axios.get(
        `http://localhost:5000/users?username=${username}&password=${password}`
      );

      if (res.data.length === 0) {
        alert("Invalid credentials");
        return;
      }

      const user = res.data[0];
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/dashboard");
      }

    } else {

      // ---- SIGNUP ----

      // 1️⃣ Check duplicate username
      const checkUser = await axios.get(
        `http://localhost:5000/users?username=${username}`
      );

      if (checkUser.data.length > 0) {
        alert("USERNAME ALREADY EXISTS");
        return;
      }

      // 2️⃣ Create new user with default requiredHours = 9
      await axios.post("http://localhost:5000/users", {
        username,
        password,
        role: "user",
        requiredHours: 9
      });

      alert("Account created successfully");

      setUsername("");
      setPassword("");
      setIsLogin(true);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{ height: "100vh", background: "#f4f6f9" }}
    >
      <div
        className="card p-4 shadow"
        style={{ width: "400px" }}
      >
        <h3 className="text-center mb-4">
          {isLogin ? "Login" : "Sign Up"}
        </h3>

        <div className="mb-3">
          <label className="form-label">Username</label>
          <input
            type="text"
            className="form-control"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Password</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button
          className="btn btn-primary w-100"
          onClick={handleSubmit}
        >
          {isLogin ? "Login" : "Create Account"}
        </button>

        <div className="text-center mt-3">
          <button
            className="btn btn-link"
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin
              ? "Don't have an account? Sign Up"
              : "Already have an account? Login"}
          </button>
        </div>

      </div>
    </div>
  );
}

export default Auth;