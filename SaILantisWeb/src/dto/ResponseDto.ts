export interface PassengerDetail {
  email: string;
  isVip: boolean;
}

export interface CrewDetail {
  crewUsername: string;
}

export interface UserResponseDTO {
  id: string;
  displayName: string;
  profilePicture: string;
  userType: string;
  roleId: number;
  roleName: string;
  isActive: boolean;
  passenger: PassengerDetail | null;
  crew: CrewDetail | null;
}

export interface GetRoleResponseDTO {
  roleId: number,
  roleName: string,
}

export interface GetPermissionResponseDTO {
  permissionId: number,
  permissionName: string,
}