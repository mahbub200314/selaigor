import { useMemo, useState } from "react";
import { FiMail, FiPhone, FiSearch, FiTrash2, FiUser } from "react-icons/fi";
import StatusBadge from "../common/StatusBadge";
import { dateTime, taka } from "../../lib/format";

/**
 * UsersPage Component
 * Admin-only page for managing system accounts, role assignments, and deletions.
 */
export default function UsersPage({ users, changeRole, deleteUser }) {
  const [search, setSearch] = useState("");

  const filteredUsers = useMemo(() => {
    if (!search.trim()) return users;
    const query = search.trim().toLowerCase();
    return users.filter(
      (user) =>
        user.name?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query) ||
        user.phone?.includes(query)
    );
  }, [users, search]);

  return (
    <section className="rounded-2xl border border-slate-100 bg-white p-5 sm:p-6 shadow-xs">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            User Management
          </h2>
          <p className="text-xs text-slate-500">
            Promote customers to manager, demote managers, or delete eligible accounts.
          </p>
        </div>

        {/* User count badge */}
        <span className="self-start rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          Total Users: {users.length}
        </span>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <FiSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users by name, email, or phone..."
          className="!mt-0 !pl-10 text-sm"
        />
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-y border-slate-200/80 bg-slate-50/50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-3 px-4">User</th>
              <th className="px-4">Contact</th>
              <th className="px-4 text-center">Orders</th>
              <th className="px-4">Total Spent</th>
              <th className="px-4">Role</th>
              <th className="px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.map((user) => {
              const isAdmin = user.role === "admin";
              return (
                <tr
                  key={user.id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  {/* User info */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                        <FiUser className="size-4" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{user.name}</p>
                        <p className="text-xs text-slate-400">
                          Joined {dateTime(user.created_at)}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Contact info */}
                  <td className="px-4">
                    <div className="flex items-center gap-1.5 text-xs text-slate-700">
                      <FiMail className="size-3 text-slate-400" />
                      <span>{user.email || "No email"}</span>
                    </div>
                    {user.phone && (
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <FiPhone className="size-3 text-slate-400" />
                        <span>{user.phone}</span>
                      </div>
                    )}
                  </td>

                  {/* Order count */}
                  <td className="px-4 text-center">
                    <span className="font-semibold text-slate-800">
                      {user.orderCount || 0}
                    </span>
                  </td>

                  {/* Total spent */}
                  <td className="px-4 font-mono font-bold text-slate-900">
                    {taka(user.totalSpent)}
                  </td>

                  {/* Role Changer */}
                  <td className="px-4">
                    {isAdmin ? (
                      <StatusBadge value="admin" />
                    ) : (
                      <select
                        value={user.role}
                        onChange={(e) => changeRole(user.id, e.target.value)}
                        className="!mt-0 !w-auto !py-1 !px-2.5 text-xs font-semibold cursor-pointer rounded-lg bg-slate-50 hover:bg-white"
                        aria-label={`Change role for ${user.name}`}
                      >
                        <option value="customer">Customer</option>
                        <option value="manager">Manager</option>
                      </select>
                    )}
                  </td>

                  {/* Action */}
                  <td className="px-4 text-right">
                    {!isAdmin && (
                      <button
                        type="button"
                        onClick={() => deleteUser(user.id, user.name)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                        title="Delete user account"
                      >
                        <FiTrash2 className="size-3.5" />
                        <span>Delete</span>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="6" className="py-12 text-center text-slate-400">
                  No users found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
