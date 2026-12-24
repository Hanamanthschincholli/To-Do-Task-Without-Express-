import React,{useState, useEffect} from 'react'
import AddTask from "../pages/AddTask"
import { API_URL } from "../config";
export const TaskList = () => {
    const [tasks, setTasks]= useState([]);
    const [loading, setLoading]=useState(true);
    const [error, setError]=useState("");

    async function getAllTasks() {
        try {
            let response = await fetch(`${API_URL}`)
            
            if(!response.ok){
                throw new Error("Failed to fetch tasks")
            }
            let data = await response.json()

            setTasks(data.result);
        } catch (error) {
            setError(error.message);
        } finally{
            setLoading(false);
        }
    }

    useEffect(()=>{
        getAllTasks();
    },[]);

    if(loading){
        return <h2 className="text-center mt-10">Loading tasks...</h2>
    }

    if(error){
        return <h2 className="text-center mt-10 text-red-500">{error}</h2>
    }

  return (
    <div className="max-w-3xl mx-auto mt-10 p-5">
        <AddTask onTaskAdded={getAllTasks}/>
        <h1 className='text-3xl font-bold text-center mb-8'>My To-Do Tasks</h1>
        {tasks.length===0 
        ?(<p className='text-center text-gray-500'>No tasks found</p>)
        :(
            tasks.map((v)=>(
                <div key={v._id} className='bg-white shadow-md rounded-lg p-5 mb-4 border'>
                    <h2 className='text-gray-600 mt-2'>{v.TaskName}</h2>
                    <p className='text-gray-600 mt-2'>{v.TaskDescription}</p>
                    <span className='inline-block mt-3 px-3 py-1 rounded-full bg-blue-100 text-blue-700'>{v.TaskStatus}</span>
                </div>
            ))
        )}
    </div>
  )
}
export default TaskList;