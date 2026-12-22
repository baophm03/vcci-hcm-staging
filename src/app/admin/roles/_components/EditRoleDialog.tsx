"use client";

import type { Dispatch, SetStateAction } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EditForm, Role, isSystemRole } from "./types";

interface EditRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedRole: Role | null;
  editForm: EditForm;
  setEditForm: Dispatch<SetStateAction<EditForm>>;
  /** Sửa: lưu thông tin. Tạo mới: chuyển sang bước phân quyền */
  onSubmit: () => void;
  isPending: boolean;
}

export function EditRoleDialog({
  open,
  onOpenChange,
  selectedRole,
  editForm,
  setEditForm,
  onSubmit,
  isPending,
}: EditRoleDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {selectedRole ? "Sửa vai trò" : "Tạo vai trò mới"}
          </DialogTitle>
          <DialogDescription>
            {selectedRole
              ? "Cập nhật tên và mô tả của vai trò"
              : "Nhập thông tin vai trò, bước tiếp theo sẽ chọn quyền hạn"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor="role-name" className="text-xs font-semibold text-gray-500">Tên vai trò *</Label>
            <Input
              id="role-name"
              value={editForm.name}
              onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Nhập tên vai trò…"
              maxLength={50}
              disabled={!!selectedRole && isSystemRole(selectedRole)}
            />
            {!!selectedRole && isSystemRole(selectedRole) && (
              <span className="block text-xs text-gray-400">Vai trò hệ thống, không thể đổi tên.</span>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="role-description" className="text-xs font-semibold text-gray-500">Mô tả</Label>
            <Textarea
              id="role-description"
              value={editForm.description}
              onChange={(e) => setEditForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Mô tả ngắn về vai trò này"
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>
          <Button
            onClick={onSubmit}
            disabled={!editForm.name.trim() || isPending}
          >
            {isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : selectedRole ? (
              <Check className="mr-1 h-4 w-4" />
            ) : null}
            {selectedRole ? "Lưu" : "Tiếp tục phân quyền"}
            {!selectedRole && <ArrowRight className="ml-1 h-4 w-4" />}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
