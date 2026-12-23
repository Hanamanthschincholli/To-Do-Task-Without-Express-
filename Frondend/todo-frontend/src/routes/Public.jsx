
import { Navigate, Outlet } from "react-router-dom";

function Public() {

    const token = localStorage.getItem("token");

    return token ? <Navigate to="/profile" replace /> : <Outlet />;

}

export default Public;
