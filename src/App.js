import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Auth from "./Components/Auth";
import UserDashboard from "./Components/UserDashboard";
import AdminDashboard from "./Components/AdminDashboard";
import AdminUserTasks from "./Components/AdminUserTasks";
import UserTaskDetail from "./Components/UserTaskDetail";

function App() {
  return (
    <Router>
      <Routes>

        {/* Login */}
        <Route path="/" element={<Auth />} />

        {/* User Dashboard */}
        <Route path="/dashboard" element={<UserDashboard />} />

        {/* Admin Dashboard */}
        <Route path="/admin" element={<AdminDashboard />} />

        {/* Admin → View User Tasks */}
        <Route path="/admin/user-tasks/:id" element={<AdminUserTasks />} />

        {/* User → Task Detail Page */}
        <Route path="/task-detail" element={<UserTaskDetail />} />

      </Routes>
    </Router>
  );
}

export default App;