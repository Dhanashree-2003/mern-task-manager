import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import axios from "axios";

const socket = io("http://localhost:5000");

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");

  const token = localStorage.getItem("token");

  // FETCH TASKS
  const fetchTasks = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/tasks", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  // REALTIME LISTENER
  useEffect(() => {
    fetchTasks();

    socket.on("tasksUpdated", () => {
      fetchTasks();
    });

    return () => {
      socket.off("tasksUpdated");
    };
  }, []);

  // ADD TASK
  const addTask = async () => {
    if (!title) return;

    try {
      await axios.post(
        "http://localhost:5000/api/tasks",
        {
          title,
          description: "Realtime task",
          status: "pending",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setTitle("");
    } catch (error) {
      console.log(error);
    }
  };

  // DELETE TASK
  const deleteTask = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold">Realtime Task Manager 🚀</h1>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/";
            }}
            className="bg-red-500 text-white px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>

        {/* ADD TASK */}

        <div className="bg-white p-4 rounded shadow flex gap-4 mb-6">
          <input
            type="text"
            placeholder="Enter task"
            className="border p-3 flex-1 rounded"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />

          <button
            onClick={addTask}
            className="bg-blue-500 text-white px-6 rounded"
          >
            Add
          </button>
        </div>

        {/* TASK LIST */}

        <div className="space-y-4">
          {tasks.length === 0 ? (
            <div className="bg-white p-4 rounded shadow">No tasks yet</div>
          ) : (
            tasks.map((task) => (
              <div
                key={task._id}
                className="bg-white p-4 rounded shadow flex justify-between items-center"
              >
                <div>
                  <h2 className="font-bold text-lg">{task.title}</h2>

                  <p className="text-gray-500">{task.status}</p>
                </div>

                <button
                  onClick={() => deleteTask(task._id)}
                  className="bg-red-500 text-white px-4 py-2 rounded"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
