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

export interface GetTaskResponseDTO {
  taskId: number,
  name: string,
  description: string | null,
  time: string
}

export interface GetTaskRequestDTO {
  crewId: number,
  date: string
}
