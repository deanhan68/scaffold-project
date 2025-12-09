"use client";

import { useMemo } from "react";
import { useScaffoldReadContract } from "~~/hooks/scaffold-eth";

export default function RatingPage() {
  // 1. Получаем массив студентов
  const { data: students } = useScaffoldReadContract({
    contractName: "AssignmentsManager",
    functionName: "getAllStudents",
  });

  const rows = useMemo(() => {
    if (!students || students.length === 0) return [];
    return students as `0x${string}`[];
  }, [students]);

  return (
    <div className="p-10 max-w-4xl mx-auto flex flex-col gap-10">
      <h1 className="text-4xl font-bold">Students Rating</h1>

      {!rows || rows.length === 0 ? (
        <p className="text-gray-500">No students yet.</p>
      ) : (
        <table className="w-full border-collapse shadow rounded-xl overflow-hidden">
          <thead>
            <tr className="bg-slate-200">
              <th className="p-3 text-left font-semibold border">Address</th>
              <th className="p-3 text-left font-semibold border">Rating</th>
            </tr>
          </thead>

          <tbody>
            {rows.map(address => (
              <RatingRow key={address} address={address} />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function RatingRow({ address }: { address: `0x${string}` }) {
  const { data: rating } = useScaffoldReadContract({
    contractName: "AssignmentsManager",
    functionName: "getRating",
    args: [address],
  });

  return (
    <tr className="hover:bg-slate-50">
      <td className="p-3 border font-mono">{address}</td>
      <td className="p-3 border">{rating?.toString() ?? "0"}</td>
    </tr>
  );
}