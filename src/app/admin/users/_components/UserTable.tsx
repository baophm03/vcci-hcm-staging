"use client";

import { AdminDataTable } from "@/components/admin/admin-data-table";
import type { AdminTablePaginationProps } from "@/components/admin/admin-table-pagination";
import {
  CheckCircle,
  Clock,
  Key,
  MoreHorizontal,
  RefreshCw,
  Shield,
  Trash2,
  UserCog,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PermissionGate } from "@/components/shared/permission-gate";
import { formatDate } from "./utils";
import { PAGE_SIZE, type User } from "./types";

interface UserTableProps {
  users: User[];
  usersLoading: boolean;
  currentPage: number;
  pagination?: AdminTablePaginationProps;
  handleOpenEdit: (user: User) => void;
  handleOpenRoleDialog: (user: User) => void;
  handleResetPassword: (user: User) => void;
  handleToggleStatus: (user: User) => void;
  onRequestDelete: (user: User) => void;
}

export function UserTable({
  users,
  usersLoading,
  currentPage,
  pagination,
  handleOpenEdit,
  handleOpenRoleDialog,
  handleResetPassword,
  handleToggleStatus,
  onRequestDelete,
}: UserTableProps) {
  return (
    <AdminDataTable
      rows={users}
      getRowKey={(user) => user.id}
      isLoading={usersLoading}
      emptyText="Không tìm thấy người dùng nào"
      showIndex={{ page: currentPage, pageSize: PAGE_SIZE }}
      pagination={pagination}
      columns={[
        {
          key: "email",
          header: "Email",
          align: "left",
          cellClassName: "text-sm text-gray-700",
          cell: (user) => (
            <>
              <p className="truncate max-w-[180px]" title={user.email}>
                {user.email}
              </p>
              {user.username && <p
              className="text-xs text-gray-500">@{user.username}</p>}
            </>
          ),
        },
        {
          key: "name",
          header: "Họ tên",
          align: "left",
          cellClassName: "text-sm text-gray-700",
          cell: (user) => (
            <p className="whitespace-nowrap">
              {user.first_name || user.last_name ? `${user.first_name || ""} ${user.last_name || ""}`.trim() : "—"}
            </p>
          ),
        },
        {
          key: "roles",
          header: "Vai trò",
          align: "center",
          cell: (user) => (
            <div className="flex flex-wrap justify-center gap-1 max-w-[140px] mx-auto">
              {user.roles?.slice(0, 2).map((roleName) => (
                <Badge key={roleName} variant="outline">
                  {roleName}
                </Badge>
              ))}
              {(user.roles?.length || 0) > 2 && (
                <Badge variant="neutral">+{user.roles!.length - 2}</Badge>
              )}
              {(!user.roles || user.roles.length === 0) && (
                <span className="text-sm text-gray-500">—</span>
              )}
            </div>
          ),
        },
        {
          key: "status",
          header: "Trạng thái",
          headerClassName: "w-[140px]",
          align: "center",
          cell: (user) => (
            <div className="flex flex-col items-center gap-1">
              <Badge
                variant={
                  user.status === "active"
                    ? "success"
                    : user.status === "pending_verification"
                      ? "warning"
                      : "danger"
                }
              >
                {user.status === "active" ? (
                  <CheckCircle className="h-3.5 w-3.5" />
                ) : user.status === "pending_verification" ? (
                  <Clock className="h-3.5 w-3.5" />
                ) : (
                  <XCircle className="h-3.5 w-3.5" />
                )}
                {user.status === "active" ? "Hoạt động" :
                  user.status === "pending_verification" ? "Chờ duyệt" :
                    user.status === "inactive" ? "Khóa" : user.status}
              </Badge>
              {user.user_auth?.must_change_password && (
                <Badge variant="neutral">
                  <Key className="h-3 w-3" />
                </Badge>
              )}
            </div>
          ),
        },
        {
          key: "created_at",
          header: "Ngày tạo",
          headerClassName: "w-[170px]",
          align: "center",
          cellClassName: "text-sm text-gray-700",
          cell: (user) => (user.created_at ? formatDate(user.created_at) : "—"),
        },
        {
          key: "updated_at",
          header: "Cập nhật",
          headerClassName: "w-[170px]",
          align: "center",
          cellClassName: "text-sm text-gray-700",
          cell: (user) => (user.updated_at ? formatDate(user.updated_at) : "—"),
        },
        {
          key: "actions",
          header: "Thao tác",
          headerClassName: "w-[130px]",
          align: "center",
          cell: (user) => (
            <PermissionGate module="USERS" action="UPDATE">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-gray-700 hover:bg-[#063e8e]/10 hover:text-[#063e8e]"
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={() => handleOpenEdit(user)}>
                    <UserCog className="mr-2 h-4 w-4" />
                    Chỉnh sửa
                  </DropdownMenuItem>
                  <PermissionGate module="ROLES" action="UPDATE">
                    <DropdownMenuItem onClick={() => handleOpenRoleDialog(user)}>
                      <Shield className="mr-2 h-4 w-4" />
                      Gán vai trò
                    </DropdownMenuItem>
                  </PermissionGate>
                  <DropdownMenuItem onClick={() => handleResetPassword(user)}>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reset mật khẩu
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleToggleStatus(user)}
                    className={user.status === "active" ? "text-red-600" : "text-[#16803d]"}
                  >
                    {user.status === "active" ? (
                      <>
                        <XCircle className="mr-2 h-4 w-4" />
                        Vô hiệu hóa
                      </>
                    ) : (
                      <>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Kích hoạt
                      </>
                    )}
                  </DropdownMenuItem>
                  <PermissionGate module="USERS" action="DELETE">
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onRequestDelete(user)}
                      className="text-red-600"
                    >
                      <Trash2 className="mr-2 h-4 w-4" />
                      Xóa
                    </DropdownMenuItem>
                  </PermissionGate>
                </DropdownMenuContent>
              </DropdownMenu>
            </PermissionGate>
          ),
        },
      ]}
    />
  );
}
