import { NavLink, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { setSearchTerm } from "../../features/ui/uiSlice";

function Navbar() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const searchTerm = useAppSelector((state) => state.ui.searchTerm);
  const isHomeRoute = location.pathname === "/";

  return (
    <header className="topbar">
      <div className="brand">
        <span className="brand-title">CryptoHeight</span>
        <span className="brand-subtitle">Live Crypto Intelligence</span>
      </div>

      <nav className="main-nav">
        <NavLink to="/" end className={({ isActive }) => (isActive ? "active-link" : "")}>Home</NavLink>
        <NavLink to="/reports" className={({ isActive }) => (isActive ? "active-link" : "")}>Live Reports</NavLink>
        <NavLink to="/ai" className={({ isActive }) => (isActive ? "active-link" : "")}>AI Recommendation</NavLink>
        <NavLink to="/about" className={({ isActive }) => (isActive ? "active-link" : "")}>About</NavLink>
      </nav>

      {isHomeRoute && (
        <div className="search-box">
          <label htmlFor="coin-search">Search</label>
          <input
            id="coin-search"
            type="text"
            placeholder="Type coin name or symbol"
            value={searchTerm}
            onChange={(event) => dispatch(setSearchTerm(event.target.value))}
          />
        </div>
      )}
    </header>
  );
}

export default Navbar;
