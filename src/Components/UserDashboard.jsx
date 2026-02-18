import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function UserDashboard() {

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [tasks, setTasks] = useState([]);

  const [editId, setEditId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStart, setEditStart] = useState("");
  const [editEnd, setEditEnd] = useState("");

  const [viewTask, setViewTask] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const tasksPerPage = 5;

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

  const handleAddTask = async () => {

    if (!title || !startTime || !endTime) return;

    const start = new Date(`2024-01-01T${startTime}`);
    const end = new Date(`2024-01-01T${endTime}`);
    const diff = (end - start) / (1000 * 60 * 60);

    await axios.post("http://localhost:5000/tasks", {
      userId: String(user.id),
      taskTitle: title,
      description,
      startTime,
      endTime,
      totalTime: diff,
      date: today
    });

    setTitle("");
    setDescription("");
    setStartTime("");
    setEndTime("");

    fetchTasks();
  };

  const handleDelete = async (id) => {
    await axios.delete(`http://localhost:5000/tasks/${id}`);
    fetchTasks();
  };

  const handleEdit = (task) => {
    setEditId(task.id);
    setEditTitle(task.taskTitle);
    setEditDescription(task.description);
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
        ...existingTask,
        taskTitle: editTitle,
        description: editDescription,
        startTime: editStart,
        endTime: editEnd,
        totalTime: diff
      }
    );

    setEditId(null);
    fetchTasks();
  };

  // Sort newest first
  const sortedTasks = [...tasks].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  const indexOfLast = currentPage * tasksPerPage;
  const indexOfFirst = indexOfLast - tasksPerPage;
  const currentTasks = sortedTasks.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);

  const todayTasks = tasks.filter(t => t.date === today);

  const todayWorked = todayTasks.reduce(
    (sum, t) => sum + Number(t.totalTime),
    0
  );

  const totalWorkedAll = tasks.reduce(
    (sum, t) => sum + Number(t.totalTime),
    0
  );

  const totalDaysWorked = new Set(tasks.map(t => t.date)).size;

  const remaining = Math.max(
    user.requiredHours - todayWorked,
    0
  );

  const isToday = (date) => date === today;

  return (
    <div className="container mt-4">

      {/* Top Right Buttons */}
      <div className="d-flex justify-content-end mb-3">
        <button
          className="btn btn-outline-primary me-2"
          onClick={() => navigate("/task-detail")}
        >
          Go to Task Detail
        </button>

        <button
          className="btn btn-outline-danger"
          onClick={() => {
            localStorage.removeItem("user");
            navigate("/");
          }}
        >
          Logout
        </button>
      </div>

      <div className="card shadow p-4">

        <h3 className="text-center mb-3">
          Welcome {user.username} !
        </h3>

        {/* Add Task */}
        <div className="row g-3">

          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <input
              type="text"
              className="form-control"
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="col-md-2">
            <input
              type="time"
              className="form-control"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>

          <div className="col-md-2">
            <input
              type="time"
              className="form-control"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>

          <div className="col-md-2">
            <button
              className="btn btn-success w-100"
              onClick={handleAddTask}
            >
              Add Task
            </button>
          </div>

        </div>

        {/* Task Table */}
        <div className="mt-4">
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
              {currentTasks.map(task => (
                <tr key={task.id}>
                  <td>{task.taskTitle}</td>
                  <td>{Number(task.totalTime).toFixed(2)}</td>
                  <td>{task.date}</td>
                  <td>

                    <button
                      className="btn btn-sm btn-info me-2"
                      onClick={() => setViewTask(task)}
                    >
                      View
                    </button>

                    <button
                      className="btn btn-sm btn-warning me-2"
                      disabled={!isToday(task.date)}
                      onClick={() => handleEdit(task)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-sm btn-danger"
                      disabled={!isToday(task.date)}
                      onClick={() => handleDelete(task.id)}
                    >
                      Delete
                    </button>

                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="d-flex justify-content-center mt-3">
          <ul className="pagination">

            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => setCurrentPage(currentPage - 1)}
              >
                Previous
              </button>
            </li>

            {[...Array(totalPages)].map((_, index) => (
              <li
                key={index}
                className={`page-item ${currentPage === index + 1 ? "active" : ""}`}
              >
                <button
                  className="page-link"
                  onClick={() => setCurrentPage(index + 1)}
                >
                  {index + 1}
                </button>
              </li>
            ))}

            <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
              <button
                className="page-link"
                onClick={() => setCurrentPage(currentPage + 1)}
              >
                Next
              </button>
            </li>

          </ul>
        </div>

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
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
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

        {/* View Popup */}
        {viewTask && (
          <div className="modal d-block" tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content p-3">
                <h5>{viewTask.taskTitle}</h5>
                <p><b>Description:</b> {viewTask.description}</p>
                <p><b>Date:</b> {viewTask.date}</p>
                <p><b>Total:</b> {Number(viewTask.totalTime).toFixed(2)} hrs</p>
                <button
                  className="btn btn-secondary"
                  onClick={() => setViewTask(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="mt-4">
          <h5>Today Summary</h5>
          <p>Worked Today: {todayWorked.toFixed(2)} hrs</p>
          <p>Required: {user.requiredHours} hrs</p>
          <p>Remaining: {remaining.toFixed(2)} hrs</p>

          <hr />

          <h5>Overall Summary</h5>
          <p>Total Worked (All Time): {totalWorkedAll.toFixed(2)} hrs</p>
          <p>Total Days Worked: {totalDaysWorked}</p>
        </div>

      </div>
    </div>
  );
}

export default UserDashboard;
