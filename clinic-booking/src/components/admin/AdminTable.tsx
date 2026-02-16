"use client";

import React from "react";

interface AdminTableProps {
  title?: string;
  headers?: string[];
  onAdd?: () => void;
  children: React.ReactNode;
}

export default function AdminTable({
  title,
  headers = [],
  onAdd,
  children,
}: AdminTableProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Header */}
      {(title || onAdd) && (
        <div className="flex items-center justify-between p-6 border-b">
          {title && (
            <h2 className="text-xl font-semibold text-gray-800">
              {title}
            </h2>
          )}

          {onAdd && (
            <button
              onClick={onAdd}
              className="bg-black text-white px-4 py-2 rounded-lg text-sm hover:bg-gray-800 transition"
            >
              + Add
            </button>
          )}
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          {headers.length > 0 && (
            <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-600">
              <tr>
                {headers.map((header) => (
                  <th key={header} className="px-6 py-4">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
          )}

          <tbody className="divide-y">{children}</tbody>
        </table>
      </div>
    </div>
  );
}
