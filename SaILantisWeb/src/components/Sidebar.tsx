import { Link } from "react-router";
import "../App.css"

const Sidebar = () => {
  return (
    <div className="flex flex-col w-1/5 h-screen bg-[#375673] text-amber-50 p-5">
      <div className="mb-10 font-bold text-xl border-b border-white pb-4">
        SaILantis
      </div>

      <nav className="flex flex-col gap-2">
        <Link 
          to="/home" 
          className="hover:bg-[#486887] px-4 py-2 rounded transition-colors duration-200"
        >
          Home
        </Link>
        <Link 
          to="/create-staff-account" 
          className="hover:bg-[#486887] px-4 py-2 rounded transition-colors duration-200"
        >
          Create Staff Account
        </Link>
        <Link 
          to="/profile"
          className="hover:bg-[#486887] px-4 py-2 rounded transition-colors duration-200"
        >
          Profile
        </Link>
      </nav>
    </div>
  );
};

export default Sidebar;