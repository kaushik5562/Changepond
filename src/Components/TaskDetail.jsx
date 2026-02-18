import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function TaskDetail() {

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [tasks, setTasks] = useState([]);
  const [filteredTasks, setFilteredTasks] = useState([]);

  const [filterType, setFilterType] = useState(""); // date | range | month
  const [singleDate, setSingleDate] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [month, setMonth] = useState("");
  const [titleSearch, setTitleSearch] = useState("");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    if (!user) {
      navigate("/");
      return;
    }
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const res = await axios.get(
      `http://localhost:5000/tasks?userId=${user.id}`
    );
    setTasks(res.data);
    setFilteredTasks(res.data);
  };

  const applyFilter = () => {

    let result = [...tasks];

    // 🔎 Title search
    if (titleSearch) {
      result = result.filter(t =>
        t.taskTitle.toLowerCase().includes(titleSearch.toLowerCase())
      );
    }

    // 📅 Single Date
    if (filterType === "date" && singleDate) {
      result = result.filter(t => t.date === singleDate);
    }

    // 📆 Range
    if (filterType === "range" && fromDate && toDate) {
      result = result.filter(t =>
        t.date >= fromDate && t.date <= toDate
      );
    }

    // 🗓 Month
    if (filterType === "month" && month) {
      result = result.filter(t =>
        t.date.startsWith(month)
      );
    }

    setFilteredTasks(result);
  };

  const totalWorked = filteredTasks.reduce(
    (sum, t) => sum + Number(t.totalTime),
    0
  );

  return (
    <div style={{ textAlign: "center", marginTop: "20px" }}>

      <div style={{ display: "flex", justifyContent: "space-between", padding: "0 40px" }}>
        <h2>Task Detail</h2>
        <button onClick={() => navigate("/dashboard")}>
          Back
        </button>
      </div>

      {/* Title Search */}
      <div style={{ marginTop: "20px" }}>
        <input
          placeholder="Search by Title"
          value={titleSearch}
          onChange={(e) => setTitleSearch(e.target.value)}
        />
      </div>

      {/* Filter Type Selection */}
      <div style={{ marginTop: "20px" }}>
        <button onClick={() => setFilterType("date")}>
          Date
        </button>

        <button
          onClick={() => setFilterType("range")}
          style={{ marginLeft: "10px" }}
        >
          From - To
        </button>

        <button
          onClick={() => setFilterType("month")}
          style={{ marginLeft: "10px" }}
        >
          Month
        </button>
      </div>

      {/* Date Filter */}
      {filterType === "date" && (
        <div style={{ marginTop: "20px" }}>
          <input
            type="date"
            max={today}
            value={singleDate}
            onChange={(e) => setSingleDate(e.target.value)}
          />
        </div>
      )}

      {/* Range Filter */}
      {filterType === "range" && (
        <div style={{ marginTop: "20px" }}>
          <input
            type="date"
            max={today}
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
          />

          <input
            type="date"
            max={today}
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            style={{ marginLeft: "10px" }}
          />
        </div>
      )}

      {/* Month Filter */}
      {filterType === "month" && (
        <div style={{ marginTop: "20px" }}>
          <input
            type="month"
            max={today.slice(0, 7)}
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>
      )}

      <div style={{ marginTop: "20px" }}>
        <button onClick={applyFilter}>
          Apply Filter
        </button>
      </div>

      {/* Table */}
      <table border="1" style={{ margin: "30px auto" }}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Total Hours</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          {filteredTasks.map(task => (
            <tr key={task.id}>
              <td>{task.taskTitle}</td>
              <td>{Number(task.totalTime).toFixed(2)}</td>
              <td>{task.date}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Total Worked Hours: {totalWorked.toFixed(2)} hrs</h3>

    </div>
  );
}

export default TaskDetail;