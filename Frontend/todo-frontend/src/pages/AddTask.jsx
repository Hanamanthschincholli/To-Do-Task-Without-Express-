import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL } from "../config";
function AddTask() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        TaskName: "",
        TaskStatus: "Pending",
        TaskDescription: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("token");

            const response = await fetch(`${API_URL}/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to add task");
            }

            alert("Task added successfully!");

            navigate("/dashboard");

        } catch (error) {
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

            <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8">

                <h1 className="text-3xl font-bold text-slate-800 text-center mb-6">
                    Add New Task
                </h1>

                <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                        <label className="block font-medium mb-2">
                            Task Name
                        </label>

                        <input
                            type="text"
                            name="TaskName"
                            value={formData.TaskName}
                            onChange={handleChange}
                            placeholder="Enter task name"
                            required
                            maxLength={100}
                            className="w-full border rounded-lg px-4 py-3"
                        />
                    </div>

                    <div>
                        <label className="block font-medium mb-2">
                            Task Status
                        </label>

                        <select
                            name="TaskStatus"
                            value={formData.TaskStatus}
                            onChange={handleChange}
                            className="w-full border rounded-lg px-4 py-3"
                        >
                            <option value="Pending">Pending</option>
                            <option value="Active">Active</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>

                    <div>
                        <label className="block font-medium mb-2">
                            Task Description
                        </label>

                        <textarea
                            name="TaskDescription"
                            value={formData.TaskDescription}
                            onChange={handleChange}
                            placeholder="Enter task description"
                            required
                            maxLength={250}
                            rows={4}
                            className="w-full border rounded-lg px-4 py-3"
                        />
                    </div>

                    {error && (
                        <p className="text-red-600 text-sm">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold disabled:bg-blue-400"
                    >
                        {loading ? "Adding Task..." : "Add Task"}
                    </button>

                </form>

            </div>

        </div>
    );
}

export default AddTask;
