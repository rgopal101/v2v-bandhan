
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Swal from "sweetalert2";

import { listTags } from "@/services/tags";
import type { Tag } from "@/services/tags";

import { listMenus } from "@/services/menu";
import type { Menu } from "@/services/menu";

import {
  listMenuPermissions,
  createMenuPermission,
  deleteMenuPermission,
} from "@/services/menu-permissions";
import type { MenuPermission } from "@/services/menu-permissions";

type PermissionGroup = {
  primary: Menu;
  children: Menu[];
};

type PaginatedResult<T> = {
  data: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

/**
 * Fetch every page from an existing paginated backend endpoint.
 * The backend currently limits each page to 100 records.
 */
async function fetchAllPages<T>(
  fetchPage: (page: number) => Promise<PaginatedResult<T>>
): Promise<T[]> {
  const firstPage = await fetchPage(1);
  const totalPages = Math.max(1, firstPage.pagination?.pages ?? 1);

  if (totalPages === 1) {
    return firstPage.data ?? [];
  }

  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      fetchPage(index + 2)
    )
  );

  return [
    ...(firstPage.data ?? []),
    ...remainingPages.flatMap((page) => page.data ?? []),
  ];
}

export default function AdminMenuPermissionsPage() {
  const queryClient = useQueryClient();

  const [selectedRole, setSelectedRole] = useState<number | null>(null);
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  // 1. Fetch tag types from backend.
  // No hardcoded tag-type database ID.
  const tagTypesQuery = useQuery({
    queryKey: ["menu-permission-tag-types"],
    queryFn: () =>
      fetchAllPages<Tag>((page) =>
        listTags({
          type: "tag-type",
          page,
          limit: 100,
        })
      ),
  });

  // Find the User Type category by its name.
  const roleType = useMemo(
    () =>
      (tagTypesQuery.data ?? []).find(
        (tag) =>
          String(tag.name).trim().toLowerCase() === "user type" &&
          Number(tag.del ?? 0) === 0
      ),
    [tagTypesQuery.data]
  );

  const roleTypeId = roleType ? Number(roleType.id) : null;

  // 2. Fetch active role tags using the dynamically found tag-type ID.
  const tagsQuery = useQuery({
    queryKey: ["menu-permission-roles", roleTypeId],
    enabled: roleTypeId !== null,
    queryFn: () =>
      fetchAllPages<Tag>((page) =>
        listTags({
          type: "tags",
          idtp: roleTypeId!,
          page,
          limit: 100,
        })
      ),
  });

  // 3. Fetch all primary menus.
  const primaryQuery = useQuery({
    queryKey: ["menu-permission-primary-menus"],
    queryFn: () =>
      fetchAllPages<Menu>((page) =>
        listMenus({
          type: "primary",
          page,
          limit: 100,
        })
      ),
  });

  // 4. Fetch all secondary menus.
  const secondaryQuery = useQuery({
    queryKey: ["menu-permission-secondary-menus"],
    queryFn: () =>
      fetchAllPages<Menu>((page) =>
        listMenus({
          type: "secondary",
          page,
          limit: 100,
        })
      ),
  });

  // 5. Fetch all existing permissions.
  const permissionsQuery = useQuery({
    queryKey: ["admin-menu-permissions"],
    queryFn: () =>
      fetchAllPages<MenuPermission>((page) =>
        listMenuPermissions({
          page,
          limit: 100,
        })
      ),
  });

  const roles: Tag[] = useMemo(
    () =>
      (tagsQuery.data ?? [])
        .filter((tag) => Number(tag.del ?? 0) === 0)
        .sort(
          (a, b) => Number(a.ord ?? 0) - Number(b.ord ?? 0)
        ),
    [tagsQuery.data]
  );

  const primaryMenus = primaryQuery.data ?? [];
  const secondaryMenus = secondaryQuery.data ?? [];
  const permissions = permissionsQuery.data ?? [];

  // Group active secondary menus under active primary menus.
  const groups: PermissionGroup[] = useMemo(() => {
    return primaryMenus
      .filter((menu) => Number(menu.del ?? 0) === 0)
      .sort(
        (a, b) => Number(a.ord ?? 0) - Number(b.ord ?? 0)
      )
      .map((primary) => ({
        primary,
        children: secondaryMenus
          .filter(
            (child) =>
              Number(child.del ?? 0) === 0 &&
              Number(child.idmenu) === Number(primary.id)
          )
          .sort(
            (a, b) => Number(a.ord ?? 0) - Number(b.ord ?? 0)
          ),
      }));
  }, [primaryMenus, secondaryMenus]);

  // Automatically select the first role.
  // Also handle a role that has been deleted or deactivated.
  useEffect(() => {
    if (roles.length === 0) {
      setSelectedRole(null);
      return;
    }

    const roleStillExists = roles.some(
      (role) => Number(role.id) === selectedRole
    );

    if (!roleStillExists) {
      setSelectedRole(Number(roles[0].id));
    }
  }, [roles, selectedRole]);

  // Load saved permissions whenever the selected role changes.
  useEffect(() => {
    if (selectedRole === null) {
      setSelected({});
      return;
    }

    const rolePermissions = permissions.filter(
      (permission) =>
        Number(permission.utype) === selectedRole
    );

    const next: Record<string, boolean> = {};

    rolePermissions.forEach((permission) => {
      const primaryId = Number(permission.idpmenu);
      const secondaryId = Number(permission.idmenu ?? 0);

      next[`${primaryId}:${secondaryId}`] = true;
    });

    setSelected(next);
  }, [selectedRole, permissions]);

  // Check whether a primary menu is selected.
function isGroupChecked(group: PermissionGroup) {
  const primaryId = Number(group.primary.id);

  // For a primary menu without children
  if (group.children.length === 0) {
    return Boolean(selected[`${primaryId}:0`]);
  }

  // Group is checked when all its children are checked
  return group.children.every((child) =>
    Boolean(selected[`${primaryId}:${child.id}`])
  );
}

  // Select or deselect a primary menu and all its children.
  function toggleGroup(group: PermissionGroup) {
    const primaryId = Number(group.primary.id);
    const shouldSelect = !isGroupChecked(group);

    setSelected((current) => {
      const next = { ...current };

      next[`${primaryId}:0`] = shouldSelect;

      group.children.forEach((child) => {
        next[`${primaryId}:${child.id}`] = shouldSelect;
      });

      return next;
    });
  }

  // Toggle an individual secondary menu.
 function toggleChild(primaryId: number, childId: number) {
  setSelected((current) => {
    const next = { ...current };
    const key = `${primaryId}:${childId}`;

    next[key] = !current[key];

    const group = groups.find(
      (item) => Number(item.primary.id) === primaryId
    );

    if (group) {
      // Parent permission is required when at least one child is selected.
      const hasSelectedChild = group.children.some((child) =>
        Boolean(next[`${primaryId}:${child.id}`])
      );

      next[`${primaryId}:0`] = hasSelectedChild;
    }

    return next;
  });
}

  // Select or deselect all menu permissions.
  function selectAll() {
    const allChecked =
      groups.length > 0 &&
      groups.every((group) => isGroupChecked(group));

    const next: Record<string, boolean> = {};

    groups.forEach((group) => {
      const primaryId = Number(group.primary.id);

      next[`${primaryId}:0`] = !allChecked;

      group.children.forEach((child) => {
        next[`${primaryId}:${child.id}`] = !allChecked;
      });
    });

    setSelected(next);
  }

  // Save permissions for the selected role.
  const savePermissions = useMutation({
    mutationFn: async () => {
      if (selectedRole === null) {
        throw new Error("Please select a position tag.");
      }

      const existing = permissions.filter(
        (item) => Number(item.utype) === selectedRole
      );

      const newRecords = Object.entries(selected)
        .filter(([, checked]) => checked)
        .map(([key]) => {
          const [primaryId, secondaryId] = key.split(":");
          const secondaryMenuId = Number(secondaryId);

          return {
            utype: selectedRole,
            idpmenu: Number(primaryId),
            idmenu: secondaryMenuId,

            // Database level:
            // 1 = Primary menu
            // 2 = Secondary menu
            uf: secondaryMenuId === 0 ? 1 : 2,
          };
        });

      // Delete existing permissions for this role.
      // Sequential requests avoid sending all deletes simultaneously.
      for (const item of existing) {
        await deleteMenuPermission(item.id);
      }

      // Create the newly selected permissions.
      for (const record of newRecords) {
        await createMenuPermission(record);
      }
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-menu-permissions"],
      });

      Swal.fire({
        icon: "success",
        title: "Permissions Saved",
        text: "Menu permissions updated successfully.",
        timer: 1500,
        showConfirmButton: false,
      });
    },

    onError: (error) => {
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text:
          error instanceof Error
            ? error.message
            : "Unable to save permissions.",
      });
    },
  });

  const isLoading =
    tagTypesQuery.isLoading ||
    tagsQuery.isLoading ||
    primaryQuery.isLoading ||
    secondaryQuery.isLoading ||
    permissionsQuery.isLoading;

  const isError =
    tagTypesQuery.isError ||
    tagsQuery.isError ||
    primaryQuery.isError ||
    secondaryQuery.isError ||
    permissionsQuery.isError;

  const errorMessage =
    tagTypesQuery.error?.message ||
    tagsQuery.error?.message ||
    primaryQuery.error?.message ||
    secondaryQuery.error?.message ||
    permissionsQuery.error?.message ||
    "Unable to load permission data.";

  const totalSelected = Object.values(selected).filter(Boolean).length;

  return (
    <div className="w-full min-w-0 bg-white">
      {/* PAGE HEADING */}
      <div className="flex h-[35px] items-center bg-gradient-to-r from-[#1479bd] to-[#08c9e9] px-3">
        <h1 className="text-[13px] font-semibold text-white">
          Menu Permission
        </h1>
      </div>

      {isLoading && (
        <div className="p-5 text-center text-sm text-gray-500">
          Loading permissions...
        </div>
      )}

      {isError && (
        <div className="m-3 border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {errorMessage}
        </div>
      )}

      {!isLoading && !isError && (
        <div className="grid w-full min-w-0 grid-cols-1 gap-3 p-[10px] md:grid-cols-[230px_minmax(0,1fr)]">
          {/* LEFT SIDE POSITION TAGS */}
          <aside className="min-w-0">
            <div className="flex flex-col gap-[2px]">
              {roles.map((role) => {
                const active =
                  selectedRole === Number(role.id);

                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() =>
                      setSelectedRole(Number(role.id))
                    }
                    className={`flex h-[34px] w-full items-center rounded-[4px] px-[15px] text-left text-[13px] font-medium tracking-wide ${
                      active
                        ? "bg-[#7661f4] text-white"
                        : "bg-white text-[#2874b7] hover:bg-[#f3f2ff]"
                    }`}
                  >
                    {role.name}
                  </button>
                );
              })}

              {roles.length === 0 && (
                <p className="p-3 text-xs text-gray-500">
                  No active position tags found under the User Type tag category.
                </p>
              )}
            </div>
          </aside>

          {/* RIGHT SIDE MENU PERMISSIONS */}
          <main className="min-w-0">
            {selectedRole === null ? (
              <div className="border border-gray-200 p-5 text-sm text-gray-500">
                Please select a position tag.
              </div>
            ) : groups.length === 0 ? (
              <div className="border border-gray-200 p-5 text-sm text-gray-500">
                No primary menus found. Please check the menus API.
              </div>
            ) : (
              <>
                {/* MENU GROUPS */}
                <div className="flex flex-col gap-[13px]">
                  {groups.map((group) => {
                    const primaryId = Number(group.primary.id);
                    const checked = isGroupChecked(group);

                    return (
                      <fieldset
                        key={primaryId}
                        className="min-w-0 border border-[#c9c9c9] px-[9px] pb-[17px] pt-[5px]"
                      >
                        {/* PRIMARY MENU */}
                        <legend className="px-[5px]">
                          <label className="inline-flex cursor-pointer items-center gap-[5px]">
                            <span className="text-[13px] font-bold uppercase text-[#1476a9]">
                              {String(group.primary.name)}
                            </span>

                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleGroup(group)}
                              className="h-[15px] w-[15px] cursor-pointer accent-[#1677e8]"
                            />
                          </label>
                        </legend>

                        {/* SECONDARY MENUS */}
                        {group.children.length > 0 && (
                          <div className="grid grid-cols-1 gap-x-[15px] gap-y-[13px] px-[1px] pt-[5px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {group.children.map((child) => {
                              const key = `${primaryId}:${child.id}`;

                              return (
                                <label
                                  key={child.id}
                                  className="flex min-h-[22px] cursor-pointer items-center gap-[5px] text-[13px] text-[#555] hover:text-[#1476a9]"
                                >
                                  <input
                                    type="checkbox"
                                    checked={Boolean(selected[key])}
                                    onChange={() =>
                                      toggleChild(
                                        primaryId,
                                        Number(child.id)
                                      )
                                    }
                                    className="h-[15px] w-[15px] shrink-0 cursor-pointer accent-[#1677e8]"
                                  />

                                  <span>{String(child.name)}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </fieldset>
                    );
                  })}
                </div>

                {/* BOTTOM ACTIONS */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 py-3">
                  <span className="text-xs text-gray-500">
                    Selected permissions: {totalSelected}
                  </span>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={selectAll}
                      disabled={savePermissions.isPending}
                      className="border border-blue-500 px-4 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                    >
                      Select / Deselect All
                    </button>

                    <button
                      type="button"
                      disabled={savePermissions.isPending}
                      onClick={() => savePermissions.mutate()}
                      className="bg-[#1677d2] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1265b5] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {savePermissions.isPending
                        ? "Saving..."
                        : "Save Permissions"}
                    </button>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      )}
    </div>
  );
}
