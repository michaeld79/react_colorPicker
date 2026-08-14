import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

export default function AppLayout() {
  return (
    <div>
      <Navbar />
      <main className="app-container">
        <Outlet />
      </main>
    </div>
  );
}
