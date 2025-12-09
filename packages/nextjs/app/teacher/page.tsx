"use client";

import { useState } from "react";
import { useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";

export default function TeacherPanel() {
  // Read: список всех заданий
  const { data: tasks } = useScaffoldReadContract({
    contractName: "AssignmentsManager",
    functionName: "getAllTasks",
  });

  // Write: createTask
  const { writeContractAsync: createTask } = useScaffoldWriteContract("AssignmentsManager");

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  const handleCreate = async () => {
    if (!title || !desc) return;

    try {
      await createTask({
        functionName: "createTask",
        args: [title, desc],
      });

      setTitle("");
      setDesc("");
    } catch (e) {
      console.error(e);
    }
  };

  // Write: setTaskActiveStatus
  const { writeContractAsync: setTaskActive } = useScaffoldWriteContract("AssignmentsManager");

  const toggleTask = async (taskId: bigint, currentStatus: boolean) => {
    try {
      await setTaskActive({
        functionName: "setTaskActiveStatus",
        args: [taskId, !currentStatus],
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Write: confirmWork
  const { writeContractAsync: confirmWork } = useScaffoldWriteContract("AssignmentsManager");

  const [confirmTaskId, setConfirmTaskId] = useState("");
  const [confirmAddress, setConfirmAddress] = useState("");
  const [confirmPoints, setConfirmPoints] = useState("");

  const handleConfirm = async () => {
    try {
      await confirmWork({
        functionName: "confirmWork",
        args: [
          BigInt(confirmTaskId),
          confirmAddress,
          BigInt(confirmPoints),
        ],
      });

      setConfirmTaskId("");
      setConfirmAddress("");
      setConfirmPoints("");
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col gap-12 p-10 max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold">Teacher Panel</h1>

      {/* Create Task */}
      <div className="p-6 border rounded-xl bg-white shadow">
        <h2 className="text-2xl font-semibold mb-4">Create new task</h2>

        <input
          type="text"
          placeholder="Task title"
          className="border p-2 rounded w-full mb-3"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Description"
          className="border p-2 rounded w-full mb-3"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />

        <button
          onClick={handleCreate}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Create Task
        </button>
      </div>

      {/* Tasks List */}
      <div>
        <h2 className="text-2xl font-semibold mb-3">All Tasks</h2>

        {!tasks || tasks.length === 0 ? (
          <p className="text-gray-500">No tasks created yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {tasks.map((task: any) => (
              <div
                key={task.id}
                className="border p-4 rounded-xl bg-gray-50 shadow"
              >
                <h3 className="text-xl font-semibold">{task.title}</h3>
                <p className="text-sm text-gray-500 mb-1">Task ID: {task.id.toString()}</p>
                <p className="text-gray-700">{task.description}</p>

                <p className="mt-2">
                  Status:{" "}
                  {task.isActive ? (
                    <span className="text-green-600 font-semibold">Active</span>
                  ) : (
                    <span className="text-red-600 font-semibold">Closed</span>
                  )}
                </p>

                <button
                  className="mt-3 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                  onClick={() =>
                    toggleTask(BigInt(task.id), task.isActive)
                  }
                >
                  {task.isActive ? "Close Task" : "Open Task"}
                </button>
                {/* Submitted works for this task */}
                <SubmittedWorks taskId={task.id} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirm Work */}
      <div className="p-6 border rounded-xl bg-white shadow">
        <h2 className="text-2xl font-semibold mb-4">Confirm Submitted Work</h2>

        <input
          type="text"
          placeholder="Task ID"
          className="border p-2 rounded w-full mb-3"
          value={confirmTaskId}
          onChange={(e) => setConfirmTaskId(e.target.value)}
        />

        <input
          type="text"
          placeholder="Student address"
          className="border p-2 rounded w-full mb-3"
          value={confirmAddress}
          onChange={(e) => setConfirmAddress(e.target.value)}
        />

        <input
          type="text"
          placeholder="Points"
          className="border p-2 rounded w-full mb-3"
          value={confirmPoints}
          onChange={(e) => setConfirmPoints(e.target.value)}
        />

        <button
          onClick={handleConfirm}
          className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Confirm Work
        </button>
      </div>
    </div>
  );
}

function SubmittedWorks({ taskId }: { taskId: bigint }) {
  const { data: submitters } = useScaffoldReadContract({
    contractName: "AssignmentsManager",
    // @ts-ignore
    functionName: "getSubmitters" as any,
    args: [taskId] as any,
  });

  return (
    <div className="mt-4 p-3 border rounded bg-white">
      <h4 className="text-lg font-semibold mb-2">Submitted Works</h4>
      {!submitters || submitters.length === 0 ? (
        <p className="text-gray-500">No submissions yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {(submitters as any as `0x${string}`[]).map((student: `0x${string}`) => (
            <StudentSubmission key={student} taskId={taskId} student={student} />
          ))}
        </div>
      )}
    </div>
  );
}

function StudentSubmission({ taskId, student }: { taskId: bigint; student: `0x${string}` }) {
  const { data: submission } = useScaffoldReadContract({
    contractName: "AssignmentsManager",
    functionName: "getSubmission",
    args: [taskId, student],
  });

  const { writeContractAsync: confirmWork } = useScaffoldWriteContract("AssignmentsManager");

  const handleConfirm = async () => {
    if (!submission || submission.confirmed) return;
    try {
      await confirmWork({
        functionName: "confirmWork",
        args: [taskId, student, BigInt(5)],
      });
    } catch (e) {
      console.error(e);
    }
  };

  const handleConfirmCustom = async (points: bigint) => {
    if (!submission || submission.confirmed) return;
    try {
      await confirmWork({
        functionName: "confirmWork",
        args: [taskId, student, points],
      });
      window.location.reload();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div
      className={`p-3 border rounded ${submission?.confirmed ? "bg-green-100" : "bg-gray-50"}`}
      style={{ order: submission?.confirmed ? 2 : 1 }}
    >
      <p className="font-mono text-sm">Student: {student}</p>
      <p>
        CID:{" "}
        {submission?.fileCID ? (
          <a
            href={`https://ipfs.io/ipfs/${submission.fileCID}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline break-all"
          >
            {submission.fileCID}
          </a>
        ) : (
          "—"
        )}
      </p>
      <p>Status: {submission?.confirmed ? "Confirmed" : "Pending"}</p>
      {!submission?.confirmed && (
        <div className="mt-2 flex gap-2">
          <input
            type="number"
            min="0"
            placeholder="Points"
            className="border p-1 rounded w-24"
            id={`points-${taskId}-${student}`}
          />
          <button
            onClick={() => {
              const el = document.getElementById(`points-${taskId}-${student}`) as HTMLInputElement | null;
              if (!el || !el.value) return;
              const value = BigInt(el.value);
              handleConfirmCustom(value);
            }}
            className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Confirm
          </button>
        </div>
      )}
    </div>
  );
}