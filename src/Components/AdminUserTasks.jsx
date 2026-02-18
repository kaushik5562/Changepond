import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";

function AdminUserTasks() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [username, setUsername] = useState("");

  const [searchTitle, setSearchTitle] = useState("");

  const [filterDate, setFilterDate] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [month, setMonth] = useState("");

  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {

    const userRes = await axios.get(`http://localhost:5000/users/${id}`);
    setUsername(userRes.data.username);

    const taskRes = await axios.get(
      `http://localhost:5000/tasks?userId=${id}`
    );

    setTasks(taskRes.data);
  };

  const handleDelete = async (taskId) => {
    await axios.delete(`http://localhost:5000/tasks/${taskId}`);
    fetchTasks();
  };

  const handleEdit = (task) => {
    setEditId(task.id);
    setEditTitle(task.taskTitle);
    setEditDesc(task.description);
    setEditStart(task.startTime);
    setEditEnd(task.endTime);
  };

  const handleUpdate = async () => {

    const start = new Date(`2024-01-01T${editStart}`);
    const end = new Date(`2024-01-01T${editEnd}`);
    const diff = (end - start) / (1000 * 60 * 60);

    const existingTask = tasks.find(t => t.id === editId);

    await axios.put(
      `http://localhost:5000/tasks/${editId}`,
      {
        ...existingTask, // preserve userId and date
        taskTitle: editTitle,
        description: editDesc,
        startTime: editStart,
        endTime: editEnd,
        totalTime: diff
      }
    );

    setEditId(null);
    fetchTasks();
  };

  // 🔥 Exclusive Filtering

  let filteredTasks = tasks.filter(task =>
    task.taskTitle.toLowerCase().includes(searchTitle.toLowerCase())
  );

  if (filterDate) {
    filteredTasks = filteredTasks.filter(t => t.date === filterDate);
  }
  else if (fromDate && toDate) {
    filteredTasks = filteredTasks.filter(t =>
      t.date >= fromDate && t.date <= toDate
    );
  }
  else if (month) {
    filteredTasks = filteredTasks.filter(t =>
      t.date.startsWith(month)
    );
  }

  const totalWorked = filteredTasks.reduce(
    (sum, t) => sum + Number(t.totalTime),
    0
  );

  return (
    <div className="container mt-4">

      <div className="d-flex justify-content-between">
        <h3>{username}'s Tasks</h3>

        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate("/admin")}
        >
          Back
        </button>
      </div>

      <div className="card shadow p-4 mt-3">

        {/* Filters */}
        <div className="row g-3 mb-3">

          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Search by title..."
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <input
              type="date"
              max={today}
              className="form-control"
              value={filterDate}
              onChange={(e) => {
                setFilterDate(e.target.value);
                setFromDate("");
                setToDate("");
                setMonth("");
              }}
            />
          </div>

          <div className="col-md-3">
            <input
              type="date"
              max={today}
              className="form-control"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setFilterDate("");
                setMonth("");
              }}
            />
          </div>

          <div className="col-md-3">
            <input
              type="date"
              max={today}
              className="form-control"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setFilterDate("");
                setMonth("");
              }}
            />
          </div>

          <div className="col-md-3">
            <input
              type="month"
              className="form-control"
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setFilterDate("");
                setFromDate("");
                setToDate("");
              }}
            />
          </div>

        </div>

        {/* Table */}
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th>Title</th>
              <th>Total Hours</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredTasks.map(task => (
              <tr key={task.id}>
                <td>{task.taskTitle}</td>
                <td>{Number(task.totalTime).toFixed(2)}</td>
                <td>{task.date}</td>
                <td>
                  <button
                    className="btn btn-sm btn-warning me-2"
                    onClick={() => handleEdit(task)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(task.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Edit Section */}
        {editId && (
          <div className="card p-3 mt-3">
            <h5>Edit Task</h5>

            <div className="row g-3">

              <div className="col-md-3">
                <input
                  className="form-control"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
              </div>

              <div className="col-md-3">
                <input
                  className="form-control"
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                />
              </div>

              <div className="col-md-2">
                <input
                  type="time"
                  className="form-control"
                  value={editStart}
                  onChange={(e) => setEditStart(e.target.value)}
                />
              </div>

              <div className="col-md-2">
                <input
                  type="time"
                  className="form-control"
                  value={editEnd}
                  onChange={(e) => setEditEnd(e.target.value)}
                />
              </div>

              <div className="col-md-2">
                <button
                  className="btn btn-success w-100"
                  onClick={handleUpdate}
                >
                  Update
                </button>
              </div>

            </div>
          </div>
        )}

        <div className="mt-4">
          <h5>Total Worked Hours: {totalWorked.toFixed(2)} hrs</h5>
        </div>

      </div>
    </div>
  );
}

export default AdminUserTasks;
