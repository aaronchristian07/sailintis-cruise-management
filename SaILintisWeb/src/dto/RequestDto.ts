export interface UpdatePassengerRequestDTO {
  id: string;
  displayName: string;
}

export interface UpdateCrewRequestDTO {
  id: string,
  crewUsername: string;
  displayName: string;
  password: string | null;
  roleId: number;
  isActive: boolean;
}

export interface CrewData {
  id: string,
  crewUsername: string;
  displayName: string;
  roleId: number;
  roleName: string;
  isActive: boolean;
}

export interface CreateTaskRequestDTO {
  name: string,
  description: string | null,
  date: string
  time: string
  crewId: number
}

export interface CreatePartsRequestDTO {
  location: string;
  severity: "Low" | "Medium" | "High" | "Critical";
  partsId: number;
  crewId: number;
}

export interface CheckRolePermissionDTO {
  roleId: number;
  permissionName: string;
}

export interface CreateScheduleDTO {
  date: string;
}

export interface CreatePerformanceDTO {
  venue: string;
  time_from: string;
  time_to: string;
  schedule_id: number;
}

export interface BookSeatsRequestDTO {
  performanceId: number;
  seatIds: number[];
  passengerId: number;
}

export interface SeatVipState {
  seatId: number;
  isVip: boolean;
}

export interface EarlyAccessSeatsDTO {
  seatVipStates: SeatVipState[];
  openToPublic: String;
}

export interface EditPerformanceDTO {
  performanceId: number;
  venue: String;
  timeFrom: String;
  timeTo: String;
}