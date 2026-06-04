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
  profilePicture: string | null;
  userType: string;
  roleId: string | null;
  roleName: string | null;
  isActive: boolean;
  passenger: PassengerDetail | null;
  crew: CrewDetail | null;
}