"use client";

import { Shield, Users, KeyRound, Edit, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PermissionGate } from "@/components/shared/permission-gate";
import { Role, isSystemRole } from "./types";

interface RoleCardProps {
  role: Role;
  onEdit: (role: Role) => void;
  onEditPermissions: (role: Role) => void;
  onDelete: (role: Role) => void;
}

export function RoleCard({ role, onEdit, onEditPermissions, onDelete }: RoleCardProps) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#063e8e]/15 bg-white p-5 shadow-sm transition-all hover:border-[#063e8e]/30 hover:shadow-md max-lg:gap-3 max-lg:p-4">
      <div className="flex min-w-0 items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf4ff]">
          <Shield className="h-6 w-6 text-[#063e8e]" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <h3 className="break-words text-[15px] font-semibold text-[#163b73]">{role.name}</h3>
            {isSystemRole(role) && (
              <Badge variant="outline">
                Hệ thống
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-gray-500">{role.description || "Không có mô tả"}</p>
          <div className="mt-2 flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {role._count?.users ?? 0} người dùng
            </span>
            <span className="flex items-center gap-1">
              <KeyRound className="h-3 w-3" />
              {role._count?.permissions ?? role.permissions?.length ?? 0} quyền
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1">
        <PermissionGate module="ROLES" action="UPDATE">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEdit(role)}
            className="h-8 text-[#063e8e] hover:bg-[#063e8e]/10 hover:text-[#063e8e]"
          >
            <Edit className="mr-1 h-4 w-4" />
            Sửa
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onEditPermissions(role)}
            className="h-8 text-[#16803d] hover:bg-[#edf7ee] hover:text-[#16803d]"
          >
            <ShieldCheck className="mr-1 h-4 w-4" />
            Phân quyền
          </Button>
        </PermissionGate>
        <PermissionGate module="ROLES" action="DELETE">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(role)}
            disabled={isSystemRole(role)}
            className="h-8 text-red-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <Trash2 className="mr-1 h-4 w-4" />
            Xóa
          </Button>
        </PermissionGate>
      </div>
    </div>
  );
}
