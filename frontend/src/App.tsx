import "./App.css";
import HomePage from "./Components/HomePage";
import BrowsePage from "./Components/BrowsePage";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import RegisterPage from "./Components/RegisterPage";
import LoginPage from "./Components/LoginPage";
import PrivateRoute from "./Components/PrivateRoute";
import CustomerPage from "./Components/CustomerPage";
import AdminPage from "./Components/AdminPage";
import NotAuthorizedPage from "./Components/NotAuthorizedPage";
import PageNotFound from "./Components/PageNotFound";

function App() {
  return (
    <>
      <Router>
        <Routes>
          {/* Public Pages */}
          <Route path="/" element={<HomePage />} />
          <Route path="/browse" element={<BrowsePage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          {/* Customer Pages */}
          <Route element={<PrivateRoute requiredRole="customer" />}>
            <Route path="/shop" element={<CustomerPage />} />
          </Route>
          {/* Admin Page */}
          <Route element={<PrivateRoute requiredRole="admin" />}>
            <Route path="/admin" element={<AdminPage />} />
          </Route>
          <Route path="/not-authorized" element={<NotAuthorizedPage />} />
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Router>
    </>
  );
}

export default App;
