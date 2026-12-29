"use client";

import type { ReactNode } from "react";
import { Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Role, UserFilters } from "./types";

interface UserFiltersBarProps {
  filters: UserFilters;
  handleSearchChange: (value: string) => void;
  handleStatusFilterChange: (value: string) => void;
  handleRoleFilterChange: (value: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  roles: Role[];
  isFetching: boolean;
  usersLoading: boolean;
  totalUsers: number;
  createAction?: ReactNode;
}

export function UserFiltersBar({
  filters,
  handleSearchChange,
  handleStatusFilterChange,
  handleRoleFilterChange,
  clearFilters,
  hasActiveFilters,
  roles,
  isFetching,
  usersLoading,
  totalUsers,
  createAction,
}: UserFiltersBarProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative w-full min-w-[200px] flex-1 sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Tìm kiếm email..."
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>

        <Select value={filters.status} onValueChange={handleStatusFilterChange}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Trạng thái" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả</SelectItem>
            <SelectItem value="active">Hoạt động</SelectItem>
            <SelectItem value="pending_verification">Chờ duyệt</SelectItem>
            <SelectItem value="inactive">Không hoạt động</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.role} onValueChange={handleRoleFilterChange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Vai trò" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả vai trò</SelectItem>
            {roles.map((role) => (
              <SelectItem key={role.id} value={role.name}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="h-10 text-gray-500 hover:text-gray-700"
          >
            <X className="mr-1 h-4 w-4" />
            Xóa lọc
          </Button>
        )}
      </div>

      <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:self-start">
        <div className="text-sm text-gray-500">
          {isFetching && !usersLoading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Đang tải...
            </span>
          ) : (
            `${totalUsers} người dùng`
          )}
        </div>
        {createAction ? (
          <div className="ml-auto w-full sm:ml-0 sm:w-auto">{createAction}</div>
        ) : null}
      </div>
    </div>
  );
}
