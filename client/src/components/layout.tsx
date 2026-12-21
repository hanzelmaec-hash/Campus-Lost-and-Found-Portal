
import { Link, NavLink, Outlet } from "react-router-dom";

function Layout() {
    return (
        <div className="app-layout">

            <aside className="sidebar">
                <Link to="/" className="brand">
                    <span className="brand-mark">C</span>
                    <span><strong>Campus Find</strong><small>Lost &amp; Found Portal</small></span>
                </Link>

                <nav>
                    <NavLink to="/" end>Dashboard</NavLink>
                    <NavLink to="/items">Items</NavLink>
                    <NavLink to="/items/new">Report Item</NavLink>
                    <NavLink to="/claims">Claims</NavLink>
                </nav>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <p>Campus community item recovery</p>
                </header>

                <section className="page-content">
                    <Outlet />
                </section>
            </main>

        </div>
    );
}

export default Layout;
