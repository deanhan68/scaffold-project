"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import {
  useScaffoldReadContract,
  useScaffoldWriteContract,
} from "~~/hooks/scaffold-eth";

export default function AssignmentsPage() {
  const { address } = useAccount();

  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [cidInput, setCidInput] = useState("");

  // Читаем список заданий
  const { data: tasks } = useScaffoldReadContract({
    contractName: "AssignmentsManager",
    functionName: "getAllTasks",
  });

  // Write-функция
  const { writeContractAsync: submitWork } = useScaffoldWriteContract(
    "AssignmentsManager"
  );

  // ЕДИНСТВЕННЫЙ handleSubmit
  const handleSubmit = async () => {
    if (!selectedTaskId) return;

    try {
      await submitWork({
        functionName: "submitWork",
        args: [BigInt(selectedTaskId), cidInput], // FIX: number -> bigint
      });

      setCidInput("");
      setSelectedTaskId(null);
    } catch (e) {
      console.error(e);
    }
  };

  // Рендер
  return (
    <div className="flex flex-col gap-10 p-10 max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold">Assignments</h1>

      {!tasks || tasks.length === 0 ? (
        <p className="text-gray-500">No tasks yet.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {tasks.map((task: any) => (
            <div
              key={task.id}
              className="border p-6 rounded-xl shadow-md bg-white"
            >
              <h2 className="text-2xl font-semibold">{task.title}</h2>
              <p className="text-gray-700 mt-2">{task.description}</p>

              <p className="mt-2 text-sm">
                Status:{" "}
                {task.isActive ? (
                  <span className="text-green-600 font-semibold">Active</span>
                ) : (
                  <span className="text-red-600 font-semibold">Closed</span>
                )}
              </p>

              {task.isActive && (
                <button
                  className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  onClick={() => setSelectedTaskId(Number(task.id))}
                >
                  Submit Work
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Форма отправки работы */}
      {selectedTaskId && (
        <div className="border p-6 rounded-xl shadow bg-gray-50">
          <h3 className="text-xl font-semibold">
            Submit work for task #{selectedTaskId}
          </h3>

          <input
            type="text"
            placeholder="Enter file CID (ipfs://...)"
            className="mt-4 p-2 border rounded w-full"
            value={cidInput}
            onChange={(e) => setCidInput(e.target.value)}
          />

          <button
            onClick={handleSubmit}
            className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Submit
          </button>
        </div>
      )}
    </div>
  );
}