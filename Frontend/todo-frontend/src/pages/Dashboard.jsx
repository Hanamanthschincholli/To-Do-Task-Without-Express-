import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL } from "../config";
function Dashboard() {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("");
    const [sort, setSort] = useState("");
    const [page, setPage]=useState(1);

    const tasksPerPage = 5;
   

    const fetchTasks = async (
        searchValue = search,
        statusValue = filter,
        sortValue = sort
      ) => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams({
                search: searchValue,
                status: statusValue,
                order: sortValue || "newest"
            });

            const response = await fetch(`${API_URL}/tasks/advanced?${params.toString()}`, {
                headers: {
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to fetch tasks");
            }

            setTasks(data.result || []);

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (value) => {
      setSearch(value);
      fetchTasks(value, filter, sort);
    };

    const handleFilter = (value) => {
        setFilter(value);
        fetchTasks(search, value, sort);
    };

    const handleSort = (value) => {
        setSort(value);
        fetchTasks(search, filter, value);
    };
    // DELETE TASK
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        try {
            const token = localStorage.getItem("token");

            console.log("DELETE FUNCTION CALLED");
            console.log("Token exists:", !!token);

            const response = await fetch(`${API_URL}/tasks/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to delete task");
            }

            setTasks((previousTasks) =>
                previousTasks.filter((task) => task._id !== id)
            );

            alert("Task deleted successfully!");

        } catch (error) {
            console.error("Delete error:", error);
            alert(error.message);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const totalPages = Math.ceil(tasks.length/tasksPerPage);
    const lastIndex = page * tasksPerPage;
    const firstIndex = lastIndex - tasksPerPage;

    const currentTasks = tasks.slice(firstIndex,lastIndex)

    return (
        <div className="min-h-screen bg-slate-100 p-6">

            <div className="max-w-6xl mx-auto">

                <div className="flex justify-between items-center mb-8">

                    <h1 className="text-3xl font-bold text-slate-800">
                        My Dashboard
                    </h1>

                    <div className="flex gap-3">

                        <Link
                            to="/profile"
                            className="bg-purple-600 hover:bg-purple-700 text-white px-5 py-3 rounded-lg font-semibold"
                        >
                            My Profile
                        </Link>

                        <Link
                            to="/tasks/add"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-semibold"
                        >
                            + Add Task
                        </Link>

                    </div>

                </div>

                {loading && (
                    <p className="text-center text-gray-500">
                        Loading tasks...
                    </p>
                )}

                {error && (
                    <p className="text-center text-red-600">
                        {error}
                    </p>
                )}
                
                  {/* TASK STATISTICS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">

                        <div className="bg-white p-6 rounded-xl shadow">
                            <h2 className="text-gray-500">Total Tasks</h2>
                            <p className="text-3xl font-bold text-blue-600">
                                {tasks.length}
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow">
                            <h2 className="text-gray-500">Active Tasks</h2>
                            <p className="text-3xl font-bold text-green-600">
                                {tasks.filter(task => task.TaskStatus === "Active").length}
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow">
                            <h2 className="text-gray-500">Pending Tasks</h2>
                            <p className="text-3xl font-bold text-yellow-600">
                                {tasks.filter(task => task.TaskStatus === "Pending").length}
                            </p>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow">
                            <h2 className="text-gray-500">Completed Tasks</h2>
                            <p className="text-3xl font-bold text-purple-600">
                                {tasks.filter(task => task.TaskStatus === "Completed").length}
                            </p>
                        </div>

                    </div>

                    
                  {/* SEARCH, FILTER AND SORT */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">

                      {/* SEARCH */}
                      <div>
                          <label className="block font-medium mb-2">
                              Search Tasks
                          </label>

                          <input
                              type="text"
                              value={search}
                              onChange={(e) => handleSearch(e.target.value)}
                              placeholder="Search tasks by name..."
                              className="w-full border border-gray-300 bg-white rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                          />
                      </div>

                    {/* FILTER */}
                      <div>
                          <label className="block font-medium mb-2">
                              Filter by Status
                          </label>

                          <select
                              value={filter}
                              onChange={(e) => handleFilter(e.target.value)}
                              className="w-full border border-gray-300 bg-white rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                          >
                              <option value="">All Tasks</option>
                              <option value="Active">Active</option>
                              <option value="Pending">Pending</option>
                              <option value="Completed">Completed</option>
                          </select>
                      </div>

                      {/* SORT */}
                      <div>
                          <label className="block font-medium mb-2">
                              Sort Tasks
                          </label>

                          <select
                              value={sort}
                              onChange={(e) => handleSort(e.target.value)}
                              className="w-full border border-gray-300 bg-white rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                          >
                              <option value="">Default Order</option>
                              <option value="newest">Newest First</option>
                              <option value="oldest">Oldest First</option>
                          </select>
                      </div>

                  </div>


                
                {!loading && !error && (
                        <>
                            {/* TASK TABLE */}
                            <div className="bg-white rounded-xl shadow overflow-x-auto">

                                <table className="w-full text-left">

                                    <thead className="bg-slate-200">
                                        <tr>
                                            <th className="p-4">Task Name</th>
                                            <th className="p-4">Description</th>
                                            <th className="p-4">Status</th>
                                            <th className="p-4">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {tasks.length > 0 ? (
                                            currentTasks.map((task) => (
                                                <tr
                                                    key={task._id}
                                                    className="border-t"
                                                >
                                                    <td className="p-4 font-medium">
                                                        {task.TaskName}
                                                    </td>

                                                    <td className="p-4">
                                                        {task.TaskDescription}
                                                    </td>

                                                    <td className="p-4">
                                                        <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-sm">
                                                            {task.TaskStatus}
                                                        </span>
                                                    </td>

                                                    <td className="p-4">
                                                        <div className="flex items-center gap-2">

                                                            <Link
                                                                to={`/tasks/edit/${task._id}`}
                                                                className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition shadow-sm"
                                                            >
                                                                Edit
                                                            </Link>

                                                            <button
                                                                onClick={() => handleDelete(task._id)}
                                                                className="inline-flex items-center justify-center bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-semibold transition shadow-sm"
                                                            >
                                                                Delete
                                                            </button>

                                                        </div>
                                                    </td>

                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td
                                                    colSpan="4"
                                                    className="p-8 text-center text-gray-500"
                                                >
                                                    No tasks found. Add your first task!
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>

                                </table>

                            </div>

                            {/* PAGINATION */}
                            {totalPages > 1 && (
                                <div className="flex flex-wrap justify-center items-center gap-3 mt-6">

                                    <button
                                        onClick={() => setPage(prev => prev - 1)}
                                        disabled={page === 1}
                                        className="px-4 py-1 rounded-lg bg-blue-500 text-white font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                                    >
                                        Previous
                                    </button>

                                    {Array.from({ length: totalPages }, (_, index) => (
                                        <button
                                            key={index + 1}
                                            onClick={() => setPage(index + 1)}
                                            className={`px-4 py-1 rounded-lg font-medium ${
                                                page === index + 1
                                                    ? "bg-blue-500 text-white"
                                                    : "bg-white border border-gray-300 hover:bg-blue-50"
                                            }`}
                                        >
                                            {index + 1}
                                        </button>
                                    ))}

                                    <button
                                        onClick={() => setPage(prev => prev + 1)}
                                        disabled={page === totalPages}
                                        className="px-4 py-1 rounded-lg bg-blue-500 text-white font-medium hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                                    >
                                        Next
                                    </button>

                                </div>
                            )}

                        </>
                )}


            </div>

        </div>
    );
}

export default Dashboard;
