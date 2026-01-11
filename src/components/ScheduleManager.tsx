import { Schedule } from '../types/schedule';

interface ScheduleManagerProps {
  schedule: Schedule | null;
  onScheduleChange: (schedule: Schedule) => void;
}

export default function ScheduleManager({ schedule, onScheduleChange }: ScheduleManagerProps) {
  // This is a placeholder component that can be used for shared schedule management logic
  return null;
}

