import { Calendar, Camera, Gavel, Globe, Landmark, MapPin, Mic, Settings, Star, User, Users, type LucideIcon } from 'lucide-react';
import type { IconName } from '../types';

const icons: Record<IconName, LucideIcon> = {
  user: User,
  users: Users,
  gavel: Gavel,
  settings: Settings,
  camera: Camera,
  landmark: Landmark,
  globe: Globe,
  'map-pin': MapPin,
  mic: Mic,
  calendar: Calendar,
  star: Star,
};

export function Icon({ name, size = 24 }: { name: IconName; size?: number }) {
  const Component = icons[name];
  return <Component size={size} aria-hidden="true" />;
}
