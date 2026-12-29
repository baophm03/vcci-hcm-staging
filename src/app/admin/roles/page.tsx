"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Loader2, AlertCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { NoPermissionMessage } from "@/components/shared/permission-gate";
import { usePermission } from "@/hooks/usePermission";
import { buildPermissionSet, permissionSetToArray } from "@/config/permissions";
import { useGetApiV10Permission } from "@/api/vcci-news/endpoints/permission";
import { requestCurrentUserRefresh } from "@/hooks/useSyncCurrentUser";
import { AdminTableLayout } from "@/components/admin/admin-table-layout";

// API imports
import {
  useGetApiV10Role,
  usePostApiV10Role,
  usePutApiV10RoleId,
  useDeleteApiV10RoleId,
} from "@/api/vcci-news/endpoints/role";

import { Role, EditForm, PermissionModuleDef } from "./_components/types";
import { RoleCard } from "./_components/RoleCard";
import { EditRoleDialog } from "./_components/EditRoleDialog";
import { RolePermissionDialog } from "./_components/RolePermissionDialog";
import { DeleteRoleDialog } from "./_components/DeleteRoleDialog";
import { AdminTablePagination } from "@/components/admin/admin-table-pagination";

export default function RolesPage() {
  const canReadRoles = usePermission("ROLES", "READ");
  const canCreateRoles = usePermission("ROLES", "CREATE");
  const queryClient = useQueryClient();

  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPermDialogOpen, setIsPermDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState<EditForm>({
    name: "",
    description: "",
    permissions: new Set(),
  });
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState("");

  // Fetch roles
  const {
    data: rolesData,
    isLoading,
    error: rolesError,
    refetch: refetchRoles,
  } = useGetApiV10Role({
    page: currentPage,
    pageSize: 10,
    filters: search.trim() ? `name@=${search.trim()}` : undefined,
  });

  // Registry quyền (module/action) từ BE - tĩnh theo bản deploy nên cache lâu
  const {
    data: permissionData,
    isLoading: isLoadingModules,
    isSuccess: isModulesLoaded,
    error: modulesError,
    refetch: refetchModules,
  } = useGetApiV10Permission({
    query: { enabled: canReadRoles, staleTime: Infinity },
  });
  const permissionModules =
    ((permissionData as unknown as { responseData?: PermissionModuleDef[] })?.responseData) ?? [];
  const loadError = (rolesError ?? modulesError) as { message?: string } | null;
  const permsEmpty = isModulesLoaded && permissionModules.length === 0;

  // Mutations
  const createRoleMutation = usePostApiV10Role();
  const updateRoleMutation = usePutApiV10RoleId();
  const deleteRoleMutation = useDeleteApiV10RoleId();

  const roles =
    (((rolesData as unknown as { responseData?: { rows?: Role[] } })?.responseData?.rows) || []) as Role[];
  const totalRoles =
    ((rolesData as unknown as { responseData?: { count?: number } })?.responseData?.count) || 0;

  // Handlers
  const handleCreateRole = () => {
    setSelectedRole(null);
    setEditForm({ name: "", description: "", permissions: new Set() });
    setIsEditDialogOpen(true);
  };

  const loadRoleForm = (role: Role) => {
    setSelectedRole(role);
    setEditForm({
      name: role.name,
      description: role.description || "",
      permissions: buildPermissionSet(role.permissions),
    });
  };

  const handleEditRole = (role: Role) => {
    loadRoleForm(role);
    setIsEditDialogOpen(true);
  };

  const handleEditPermissions = (role: Role) => {
    loadRoleForm(role);
    setIsPermDialogOpen(true);
  };

  // Tạo mới: bước 1 (thông tin) -> bước 2 (phân quyền). Sửa: lưu thông tin luôn.
  const handleSubmitInfo = () => {
    if (!editForm.name.trim()) {
      toast.error("Vui lòng nhập tên vai trò");
      return;
    }
    if (selectedRole) {
      void handleSaveRole();
      return;
    }
    setIsEditDialogOpen(false);
    setIsPermDialogOpen(true);
  };

  const handleDeleteRole = (role: Role) => {
    setRoleToDelete(role);
    setIsDeleteDialogOpen(true);
  };

  const handleSaveRole = async () => {
    if (!editForm.name.trim()) {
      toast.error("Vui lòng nhập tên vai trò");
      return;
    }

    if (isPermDialogOpen && editForm.permissions.size === 0) {
      toast.error("Vui lòng chọn ít nhất một quyền");
      return;
    }

    try {
      if (selectedRole) {
        // Update existing role (name, description, permissions)
        await updateRoleMutation.mutateAsync({
          id: selectedRole.id,
          data: {
            name: editForm.name.trim(),
            description: editForm.description || null,
            permissions: permissionSetToArray(editForm.permissions),
          },
        });
        toast.success("Cập nhật vai trò thành công!");
      } else {
        // Create new role with permissions
        await createRoleMutation.mutateAsync({
          data: {
            name: editForm.name.trim(),
            description: editForm.description || undefined,
            permissions: permissionSetToArray(editForm.permissions),
          },
        });
        toast.success("Tạo vai trò thành công!");
      }
      setIsEditDialogOpen(false);
      setIsPermDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/v1.0/role"], exact: false });
      // Quyền của chính user có thể vừa đổi -> làm mới /auth/me
      requestCurrentUserRefresh();
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err?.message || "Lưu vai trò thất bại");
    }
  };

  const handleConfirmDelete = async () => {
    if (!roleToDelete) return;
    try {
      await deleteRoleMutation.mutateAsync({ id: roleToDelete.id });
      toast.success("Xóa vai trò thành công!");
      setIsDeleteDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/v1.0/role"], exact: false });
    } catch (error: unknown) {
      const err = error as { message?: string };
      toast.error(err?.message || "Xóa vai trò thất bại");
    }
  };

  if (!canReadRoles) {
    return <NoPermissionMessage />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[#163b73]">Quản lý Vai trò</h1>
          <p className="mt-1 text-sm text-gray-500">
            Quản lý vai trò và phân quyền cho người dùng
          </p>
        </div>
      </div>

      {loadError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Không tải đủ danh sách vai trò và quyền</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-2">
            <span>{loadError.message || "Đã có lỗi xảy ra"}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void refetchRoles();
                void refetchModules();
              }}
            >
              Thử lại
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {!loadError && permsEmpty && (
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Danh mục quyền đang trống</AlertTitle>
          <AlertDescription>
            BE chưa trả về quyền nào; cần đồng bộ danh mục quyền trước khi phân quyền.
          </AlertDescription>
        </Alert>
      )}

      <AdminTableLayout
        searchValue={search}
        searchPlaceholder="Tìm kiếm vai trò..."
        onSearchChange={(value) => {
          setSearch(value);
          setCurrentPage(1);
        }}
        actionLabel={canCreateRoles ? "Tạo vai trò mới" : undefined}
        actionIcon={<Plus className="mr-2 h-4 w-4" />}
        actionMeta={
          <div className="rounded-xl border border-[#063e8e]/15 bg-[#f8fbff] px-4 py-2 text-sm font-semibold text-[#163b73]">
            Tổng số vai trò: {totalRoles}
          </div>
        }
        onActionClick={handleCreateRole}
        showFrame={false}
      >
        {isLoading && (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="h-8 w-8 animate-spin text-[#063e8e]" />
          </div>
        )}

        {!isLoading && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 max-lg:gap-3">
            {roles.map((role) => (
              <RoleCard
                key={role.id}
                role={role}
                onEdit={handleEditRole}
                onEditPermissions={handleEditPermissions}
                onDelete={handleDeleteRole}
              />
            ))}
          </div>
        )}

        {roles.length === 0 && !isLoading && !loadError && (
          <div className="rounded-xl border border-[#063e8e]/10 bg-[#f8fbff] p-10 text-center">
            <p className="text-gray-500">
              {search.trim() ? "Không tìm thấy vai trò phù hợp" : "Chưa có vai trò nào"}
            </p>
          </div>
        )}

        <AdminTablePagination
          page={currentPage}
          pageSize={10}
          total={totalRoles}
          onPageChange={setCurrentPage}
          itemLabel="vai trò"
          disabled={isLoading}
        />
      </AdminTableLayout>

      {/* Edit/Create Info Dialog */}
      <EditRoleDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        selectedRole={selectedRole}
        editForm={editForm}
        setEditForm={setEditForm}
        onSubmit={handleSubmitInfo}
        isPending={createRoleMutation.isPending || updateRoleMutation.isPending}
      />

      {/* Permission Dialog */}
      <RolePermissionDialog
        open={isPermDialogOpen}
        onOpenChange={setIsPermDialogOpen}
        selectedRole={selectedRole}
        editForm={editForm}
        setEditForm={setEditForm}
        permissionModules={permissionModules}
        isLoadingModules={isLoadingModules}
        onSave={handleSaveRole}
        isPending={createRoleMutation.isPending || updateRoleMutation.isPending}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteRoleDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        roleToDelete={roleToDelete}
        onConfirm={handleConfirmDelete}
        isPending={deleteRoleMutation.isPending}
      />
    </div>
  );
}
