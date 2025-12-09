"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import {
  useScaffoldReadContract,
} from "~~/hooks/scaffold-eth";

export default function MySubmissionsPage() {
  const { address } = useAccount();
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);

  // Список всех заданий
  const { data: tasks } = useScaffoldReadContract({
    contractName: "AssignmentsManager",
    functionName: "getAllTasks",
  });

  // Читаем отправленную работу по выбранному заданию
  const hasSelection = selectedTaskId !== null && address;

  const { data: submission } = useScaffoldReadContract({
    contractName: "AssignmentsManager",
    functionName: "getSubmission",
    args: [
      selectedTaskId !== null ? BigInt(selectedTaskId) : undefined,
      address ? (address as `0x${string}`) : undefined,
    ],
  });

  return (
    <div className="flex flex-col gap-10 p-10 max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold">My Submissions</h1>

      {!address && (
        <p className="text-red-600 font-semibold">
          Please connect your wallet to see your submissions.
        </p>
      )}

      {/* Блок выбора задания */}
      <div>
        <h2 className="text-2xl font-semibold mb-3">Select task</h2>

        {!tasks || tasks.length === 0 ? (
          <p className="text-gray-500">No tasks available.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {tasks.map((task: any) => (
              <button
                key={task.id}
                className={`border p-3 rounded-lg text-left shadow-sm bg-white hover:bg-blue-50 ${
                  selectedTaskId === Number(task.id) ? "border-blue-600" : ""
                }`}
                onClick={() => setSelectedTaskId(Number(task.id))}
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">{task.title}</span>
                  <span className="text-sm text-gray-500">
                    #{String(task.id)}
                  </span>
                </div>
                <p className="text-gray-700 text-sm mt-1">
                  {task.description}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Информация по выбранному заданию */}
      <div className="border p-6 rounded-xl bg-white shadow">
        <h2 className="text-2xl font-semibold mb-3">My submission</h2>

        {!selectedTaskId && (
          <p className="text-gray-500">
            Select a task above to see your submission.
          </p>
        )}

        {selectedTaskId && !submission && (
          <p className="text-gray-500">
            No submission data yet or loading...
          </p>
        )}

        {selectedTaskId && submission && (
          <div className="space-y-2">
            <p>
              <span className="font-semibold">Submitted:</span>{" "}
              {submission.submitted ? (
                <span className="text-green-600 font-semibold">Yes</span>
              ) : (
                <span className="text-red-600 font-semibold">No</span>
              )}
            </p>

            <p>
              <span className="font-semibold">Confirmed by teacher:</span>{" "}
              {submission.confirmed ? (
                <span className="text-green-600 font-semibold">Yes</span>
              ) : (
                <span className="text-yellow-600 font-semibold">No</span>
              )}
            </p>

            <p className="break-all">
              <span className="font-semibold">File CID / URL:</span>{" "}
              {submission.fileCID && submission.fileCID.length > 0
                ? submission.fileCID
                : "—"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}