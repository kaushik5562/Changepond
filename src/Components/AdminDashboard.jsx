import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {

  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  const [editId, setEditId] = useState(null);
  const [newHours, setNewHours] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const res = await axios.get("http://localhost:5000/users");
    setUsers(res.data);
  };

  const handleDeleteUser = async (id) => {
    await axios.delete(`http://localhost:5000/users/${id}`);
    fetchUsers();
  };

  const handleEdit = (u) => {
    setEditId(u.id);
    setNewHours(u.requiredHours);
  };

  const handleUpdate = async () => {
    const updatedUser = users.find(u => u.id === editId);

    await axios.put(`http://localhost:5000/users/${editId}`, {
      ...updatedUser,
      requiredHours: Number(newHours)
    });

    setEditId(null);
    fetchUsers();
  };

  const filteredUsers = users.filter(u =>
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="container mt-4">

      {/* Top Right Logout */}
      <div className="d-flex justify-content-end">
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

      <div className="card shadow p-4 mt-3">

        <h3 className="text-center mb-4">
          Welcome Admin - {user.username}
        </h3>

        {/* Search */}
        <div className="row mb-3">
          <div className="col-md-4 offset-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="Search by username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Users Table */}
        <table className="table table-striped table-hover">
          <thead className="table-dark">
            <tr>
              <th>Username</th>
              <th>Role</th>
              <th>Required Hours</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((u) => (
              <tr key={u.id}>
                <td>{u.username}</td>
                <td>{u.role}</td>
                <td>{u.requiredHours}</td>
                <td>
                  {u.role !== "admin" && (
                    <>
                      <button
                        className="btn btn-sm btn-info me-2"
                        onClick={() => navigate(`/admin/user-tasks/${u.id}`)}
                      >
                        View Tasks
                      </button>

                      <button
                        className="btn btn-sm btn-warning me-2"
                        onClick={() => handleEdit(u)}
                      >
                        Edit Required Hours
                      </button>

                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDeleteUser(u.id)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Edit Required Hours Section */}
        {editId && (
          <div className="card p-3 mt-3">
            <h5>Update Required Hours</h5>

            <div className="row g-3 align-items-center">
              <div className="col-md-4">
                <input
                  type="number"
                  className="form-control"
                  value={newHours}
                  onChange={(e) => setNewHours(e.target.value)}
                />
              </div>

              <div className="col-md-2">
                <button
                  className="btn btn-success"
                  onClick={handleUpdate}
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminDashboard;
