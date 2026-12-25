
export interface MenuItemDto {
  id: string;
  title: string;
  path: string;
  icon: string;
  order: number;
  parentId: string | null;
}

export interface AuthUserDto {
  id: string;
  name: string;
  email: string;
  role: string;
  isRootAdmin: boolean;
  isTempPromoted: boolean;
  tempRoleExpiresAt: Date | null;
}

export interface AuthSessionPayload {
  user: AuthUserDto;
  permissions: string[];
  menus: MenuItemDto[];
}

export interface LoginResponse extends AuthSessionPayload {
  token: string;
}