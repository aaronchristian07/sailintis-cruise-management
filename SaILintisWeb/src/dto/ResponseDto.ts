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

export interface GetPartsRequestResponseDTO {
  requestId: number;
  location: string;
  severity: string;
  status: "Unprocessed" | "On Hold" | "OnHold" | "Accepted" | "Rejected";
  partsName: string;
  partsCondition: string;
  crewUsername: string;
}

export interface GetPartsResponseDTO {
  partId: number;
  partName: string;
  inventoryCount: number;
  condition: "New" | "Used" | "Damaged";
}

export interface PerformanceResponseDTO {
  performanceId: number;
  venue: string;
  timeFrom: string;
  timeTo: string;
  openToPublic: string;
  totalSeats: number;
  occupiedSeats: number;
}

export interface ScheduleWithPerformancesDTO {
  scheduleId: number;
  date: string;
  performances: PerformanceResponseDTO[];
}

export interface SeatData {
  seatId: number;
  performanceId: number;
  rowIndex: number;
  colIndex: number;
  isOccupied: boolean;
  isVip: boolean;
  occupiedByPassengerId: number | null;
}

// export interface PerformanceSeatDTO {
//   totalSeats: number,
//   occupiedSeats: number,
//   vacantSeats: number,
//   seats: SeatData[],
// }

export interface PerformanceDetailDTO {
  performance: PerformanceResponseDTO;
  scheduleDate: string;
  isManager: boolean;
}

export interface ShipAnnouncement {
  announcementId: number;
  message: string;
  sentAt: string;
  sentByCrewId: number;
}

export interface PerformanceEvaluationResponseDTO {
  evaluationId: number;
  crewMemberId: number;
  month: number;
  year: number;
  jobPerformance: string;
  discipline: string;
  overallPerformance: string | null;
}

export interface TransactionResponseDTO {
  transactionId: number;
  passengerId: number;
  voyageId: number;
  category: string;
  amount: number;
  transactionMade: string;
}

export interface CategorySpendingDTO {
  category: string;
  amount: number;
}
