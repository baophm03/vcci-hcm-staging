"use client";

import type { Dispatch, SetStateAction } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { permKey, togglePermissionInSet, type PermissionKey } from "@/config/permissions";
import { EditForm, PermissionModuleDef, Role } from "./types";

interface RolePermissionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRole: Role | null;
  editForm: EditForm;
  setEditForm: Dispatch<SetStateAction<EditForm>>;
  /** Registry từ GET /permission */
  permissionModules: PermissionModuleDef[];
  isLoadingModules: boolean;
  onSave: () => void;
  isPending: boolean;
}

const checkboxClass =
  "data-[state=indeterminate]:border-[#063e8e]/30 data-[state=indeterminate]:bg-[#063e8e]/30";

const checkState = (checked: number, total: number) =>
  total > 0 && checked === total ? true : checked > 0 ? "indeterminate" : false;

export function RolePermissionDialog({
  open,
  onOpenChange,
  selectedRole,
  editForm,
  setEditForm,
  permissionModules,
  isLoadingModules,
  onSave,
  isPending,
}: RolePermissionDialogProps) {
  const allKeys = permissionModules.flatMap((m) => m.actions.map((a) => permKey(m.module, a.action)));
  const selectedCount = allKeys.filter((k) => editForm.permissions.has(k)).length;
  const permsEmpty = !isLoadingModules && permissionModules.length === 0;
  const roleName = editForm.name.trim() || selectedRole?.name;

  const setKeys = (keys: PermissionKey[], checked: boolean) =>
    setEditForm((prev) => {
      const next = new Set(prev.permissions);
      for (const key of keys) {
        if (checked) next.add(key);
        else next.delete(key);
      }
      return { ...prev, permissions: next };
    });

  const toggle = (module: string, action: string) =>
    setEditForm((prev) => ({ ...prev, permissions: togglePermissionInSet(prev.permissions, module, action) }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-hidden sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>
            Phân quyền{roleName ? ` — ${roleName}` : ""}
          </DialogTitle>
          <DialogDescription>Chọn các quyền hạn áp dụng cho vai trò này</DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-gray-700">Quyền hạn *</span>
            <div className="flex items-center gap-4">
              <span className="text-xs text-gray-500">
                Đã chọn: {selectedCount}/{allKeys.length}
              </span>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-[#163b73]">
                <Checkbox
                  checked={checkState(selectedCount, allKeys.length)}
                  onCheckedChange={() => setKeys(allKeys, selectedCount !== allKeys.length)}
                  disabled={allKeys.length === 0}
                  className={checkboxClass}
                />
                Chọn tất cả
              </label>
            </div>
          </div>
          <p className="text-xs text-gray-500">
            <b>Xem trang</b>: hiện menu và vào được trang. <b>Đọc</b>: gọi API lấy dữ liệu. Thường cần chọn cả hai.
          </p>
        </div>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-4">
          {isLoadingModules && (
            <div className="flex items-center justify-center py-6">
              <Loader2 className="h-6 w-6 animate-spin text-[#063e8e]" />
            </div>
          )}
          {permsEmpty && (
            <p className="py-4 text-center text-sm text-gray-500">Không tải được danh sách quyền</p>
          )}
          {permissionModules.map((mod) => {
            const keys = mod.actions.map((a) => permKey(mod.module, a.action));
            const checkedCount = keys.filter((k) => editForm.permissions.has(k)).length;
            return (
              <div key={mod.module} className="rounded-xl border border-[#063e8e]/10 bg-white p-4">
                <label className="flex cursor-pointer items-start gap-2.5 border-b border-[#063e8e]/10 pb-3">
                  <Checkbox
                    aria-label={`${mod.label} - Tất cả`}
                    checked={checkState(checkedCount, keys.length)}
                    onCheckedChange={() => setKeys(keys, checkedCount !== keys.length)}
                    className={`mt-0.5 ${checkboxClass}`}
                  />
                  <span className="leading-tight">
                    <span className="block text-sm font-semibold text-[#163b73]">{mod.label}</span>
                    {mod.description ? (
                      <span className="mt-0.5 block text-xs text-gray-500">{mod.description}</span>
                    ) : null}
                    <span className="mt-0.5 block text-[11px] font-medium text-gray-400">
                      Đã bật {checkedCount}/{keys.length} quyền
                    </span>
                  </span>
                </label>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 pt-3 sm:grid-cols-3 lg:grid-cols-4">
                  {mod.actions.map((a) => (
                    <label key={a.action} className="flex min-w-0 cursor-pointer items-start gap-2">
                      <Checkbox
                        aria-label={`${mod.label} - ${a.label}`}
                        checked={editForm.permissions.has(permKey(mod.module, a.action))}
                        onCheckedChange={() => toggle(mod.module, a.action)}
                        className={`mt-0.5 shrink-0 ${checkboxClass}`}
                      />
                      <span className="min-w-0 text-sm leading-tight text-gray-700" title={a.description ?? undefined}>
                        {a.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>
          <Button
            onClick={onSave}
            disabled={isPending || isLoadingModules || permsEmpty || editForm.permissions.size === 0}
          >
            {isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Check className="mr-1 h-4 w-4" />}
            Lưu quyền hạn
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
