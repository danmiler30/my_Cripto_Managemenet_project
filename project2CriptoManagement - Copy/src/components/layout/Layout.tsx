import { Outlet } from "react-router-dom";
import { useEffect, useState } from "react";
import Navbar from "./Navbar";

function Layout() {
  const [offset, setOffset] = useState(0);

  // A small parallax effect: the hero background moves slower than the scroll.
  useEffect(() => {
    const onScroll = () => {
      setOffset(window.scrollY * 0.35);
    };

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="app-shell">
      <Navbar />

      <section className="hero" style={{ backgroundPositionY: `${-offset}px` }}>
        <div className="hero-overlay" />
        <div className="hero-content">
          <h1>CryptoHeight Dashboard</h1>
          <p>Track markets, watch live prices, and get AI-backed insights in one place.</p>
        </div>
      </section>

      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
