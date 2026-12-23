import { useNavigate,Link } from "react-router-dom";

function Profile() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user") || "null");

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
    };

    return (
        <div className="min-h-screen bg-slate-100 p-6">

            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8">

                <div className="flex justify-between items-center mb-8">

                    <h1 className="text-3xl font-bold text-slate-800">
                        My Profile
                    </h1>

                    <button
                        onClick={handleLogout}
                        className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg"
                    >
                        Logout
                    </button>

                </div>

                <div className="space-y-5">

                    <div>
                        <label className="text-gray-500 text-sm">
                            Full Name
                        </label>

                        <p className="text-lg font-semibold text-slate-800">
                            {user?.name || "User"}
                        </p>
                    </div>

                    <div>
                        <label className="text-gray-500 text-sm">
                            Email Address
                        </label>

                        <p className="text-lg font-semibold text-slate-800">
                            {user?.email || "No email available"}
                        </p>
                    </div>
                    <Link
                        to="/dashboard"
                        className="bg-blue-600 text-white px-5 py-3 rounded-lg"
                    >
                          View All Tasks
                    </Link>
                </div>

            </div>

        </div>
    );
}

export default Profile;