
export interface UserSummaryDto {
  id: string;
  name: string;
  email: string;
  role: string;
  baseRole: string;
  isRootAdmin: boolean;
  isTempPromoted: boolean;
  tempRoleExpiresAt: Date | null;
  isActive: boolean;
  createdAt?: Date;
}

export interface ListUsersFilter {
  search?: string;
  roleId?: string;
  isTempPromoted?: boolean;
}