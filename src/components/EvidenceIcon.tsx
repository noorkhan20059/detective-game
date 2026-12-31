import {
  BookOpen,
  Camera,
  Compass,
  Disc,
  FileText,
  Fingerprint,
  Flame,
  FlaskConical,
  KeyRound,
  Mail,
  PhoneCall,
  Scissors,
  Shield,
  Usb,
  Watch,
  Wine,
} from 'lucide-react';
import type { EvidenceItem } from '../lib/types';

export function EvidenceIcon({
  icon,
  className = 'h-5 w-5',
}: {
  icon: EvidenceItem['icon'];
  className?: string;
}) {
  switch (icon) {
    case 'watch':
      return <Watch className={className} />;
    case 'camera':
      return <Camera className={className} />;
    case 'fingerprint':
      return <Fingerprint className={className} />;
    case 'key':
      return <KeyRound className={className} />;
    case 'glass':
      return <Wine className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'usb':
      return <Usb className={className} />;
    case 'tape':
      return <Disc className={className} />;
    case 'phone':
      return <PhoneCall className={className} />;
    case 'fabric':
      return <Scissors className={className} />;
    case 'flask':
      return <FlaskConical className={className} />;
    case 'mail':
      return <Mail className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'compass':
      return <Compass className={className} />;
    default:
      return <FileText className={className} />;
  }
}
