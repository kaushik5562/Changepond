import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function UserTaskDetail() {

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [tasks, setTasks] = useState([]);
  const [searchTitle, setSearchTitle] = useState("");
  const [singleDate, setSingleDate] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [month, setMonth] = useState("");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const res = await axios.get(
      `http://localhost:5000/tasks?userId=${user.id}`
    );
    setTasks(res.data);
  };

  // ---- FILTER LOGIC (UNCHANGED) ----

  let filteredTasks = tasks;

  if (searchTitle) {
    filteredTasks = filteredTasks.filter(t =>
      t.taskTitle.toLowerCase().includes(searchTitle.toLowerCase())
    );
  }

  if (singleDate) {
    filteredTasks = filteredTasks.filter(t =>
      t.date === singleDate
    );
  }

  if (fromDate && toDate) {
    filteredTasks = filteredTasks.filter(t =>
      t.date >= fromDate && t.date <= toDate
    );
  }

  if (month) {
    filteredTasks = filteredTasks.filter(t =>
      t.date.startsWith(month)
    );
  }

  const totalWorked = filteredTasks.reduce((sum, t) => {
    return sum + Number(t.totalTime);
  }, 0);

  return (
    <div className="container mt-4">

      <div className="card shadow p-4">

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="mb-0">Task Detail</h3>
          <button
            className="btn btn-outline-secondary"
            onClick={() => navigate("/dashboard")}
          >
            Back to Dashboard
          </button>
        </div>

        {/* Filters Section */}
        <div className="row g-3 mb-4">

          {/* Title Search */}
          <div className="col-md-4">
            <label className="form-label">Search by Title</label>
            <input
              type="text"
              className="form-control"
              placeholder="Enter title"
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
            />
          </div>

          {/* Single Date */}
          <div className="col-md-4">
            <label className="form-label">Filter by Date</label>
            <input
              type="date"
              className="form-control"
              value={singleDate}
              max={today}
              onChange={(e) => {
                setSingleDate(e.target.value);
                setFromDate("");
                setToDate("");
                setMonth("");
              }}
            />
          </div>

          {/* From Date */}
          <div className="col-md-4">
            <label className="form-label">From Date</label>
            <input
              type="date"
              className="form-control"
              value={fromDate}
              max={today}
              onChange={(e) => {
                setFromDate(e.target.value);
                setSingleDate("");
                setMonth("");
              }}
            />
          </div>

          {/* To Date */}
          <div className="col-md-4">
            <label className="form-label">To Date</label>
            <input
              type="date"
              className="form-control"
              value={toDate}
              max={today}
              onChange={(e) => {
                setToDate(e.target.value);
                setSingleDate("");
                setMonth("");
              }}
            />
          </div>

          {/* Month */}
          <div className="col-md-4">
            <label className="form-label">Month Wise</label>
            <input
              type="month"
              className="form-control"
              value={month}
              max={today.slice(0, 7)}
              onChange={(e) => {
                setMonth(e.target.value);
                setSingleDate("");
                setFromDate("");
                setToDate("");
              }}
            />
          </div>

        </div>

        {/* Table */}
        <div className="table-responsive">
          <table className="table table-bordered table-hover">
            <thead className="table-dark">
              <tr>
                <th>Title</th>
                <th>Description</th>
                <th>Start</th>
                <th>End</th>
                <th>Total Hours</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredTasks.length > 0 ? (
                filteredTasks.map(task => (
                  <tr key={task.id}>
                    <td>{task.taskTitle}</td>
                    <td>{task.description}</td>
                    <td>{task.startTime}</td>
                    <td>{task.endTime}</td>
                    <td>{Number(task.totalTime).toFixed(2)}</td>
                    <td>{task.date}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center">
                    No tasks found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Total Section */}
        <div className="text-end mt-3">
          <h5>
            Total Worked Hours:{" "}
            <span className="badge bg-primary">
              {totalWorked.toFixed(2)} hrs
            </span>
          </h5>
        </div>

      </div>
    </div>
  );
}

export default UserTaskDetail;
