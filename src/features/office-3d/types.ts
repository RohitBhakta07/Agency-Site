export type DepartmentKey = 'supervisor' | 'leads' | 'support' | 'onboarding';

export interface StationData {
  key: DepartmentKey;
  name: string;
  role: string;
  position: [number, number, number];
  color: string;
  activeStatus: 'idle' | 'working' | 'waiting_approval' | 'dispatched';
  currentTask: string;
  tasksCompleted: number;
  lastEvent: string;
}

export interface CourierMission {
  id: string;
  sourceKey: DepartmentKey;
  targetKey: DepartmentKey;
  progress: number; // 0 to 1
  phase: 'walking_to' | 'handing_off' | 'walking_back' | 'finished';
  documentTitle: string;
}
