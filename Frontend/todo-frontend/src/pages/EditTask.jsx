
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API_URL } from "../config";
function EditTask() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        TaskName: "",
        TaskStatus: "Pending",
        TaskDescription: ""
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

   
    // Fetch existing task
    useEffect(() => {
        const fetchTask = async () => {
            try {
                const token = localStorage.getItem("token");

                const response = await fetch(`${API_URL}/tasks/${id}`, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (!response.ok || !data.result) {
                    throw new Error(data.message || "Task not found");
                }

                setFormData({
                    TaskName: data.result.TaskName || "",
                    TaskStatus: data.result.TaskStatus || "Pending",
                    TaskDescription: data.result.TaskDescription || ""
                });

            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchTask();
    }, [id]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    
    // Update task
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        try {
            const token = localStorage.getItem("token");
            console.log("PUT URL:", `${API_URL}/tasks/${id}`);
                console.log("PUT token exists:", !!token);
                console.log("PUT headers:", {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                });

            const response = await fetch(`${API_URL}/tasks/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Task update failed");
            }

            alert("Task updated successfully!");

            navigate("/dashboard");

        } catch (error) {
            setError(error.message);
        }
    };

    if (loading) {
        return <p className="text-center mt-10">Loading task...</p>;
    }

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">

            <div className="w-full max-w-lg bg-white rounded-2xl shadow-lg p-8">

                <h1 className="text-3xl font-bold text-center mb-6">
                    Edit Task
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
                            required
                            maxLength={250}
                            rows="4"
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
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
                    >
                        Update Task
                    </button>

                </form>

            </div>

        </div>
    );
}

export default EditTask;
