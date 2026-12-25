
import { Link, NavLink, Outlet } from "react-router-dom";
import logo from "../assets/logo.png";

function Layout() {
    return (
        <div className="app-layout">

            <aside className="sidebar">
                <Link to="/" className="brand">

                    <img src={logo} alt="Campus Lost and Found logo" style={{ width: 64, height: 64, flexShrink: 0 }} />

                    <span>
                        <strong>CAMPUS FOUND</strong><small>Lost &amp; Found Portal</small>
                    </span>

                </Link>
                <nav>

                    <NavLink to="/" end>Dashboard</NavLink>
                    <NavLink to="/items" end>Item Management</NavLink>
                    <NavLink to="/items/new">Report Item</NavLink>
                    <NavLink to="/claims">Claims Management</NavLink>

                </nav>
            </aside>

            <main className="main-content">

                {/* <header className="topbar">
                    <p>Campus community item recovery</p>
                </header> */}

                <section className="page-content">
                    <Outlet />
                </section>
            </main>

        </div>
    );
}

export default Layout;
