import {
  BookOpen,
  Brain,
  Code2,
  Compass,
  FlaskConical,
  Flower2,
  Folder,
  Globe,
  Headphones,
  Palette,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  compass: Compass,
  zap: Zap,
  flower: Flower2,
  brain: Brain,
  headphones: Headphones,
  flask: FlaskConical,
  globe: Globe,
  code: Code2,
  palette: Palette,
  book: BookOpen,
  // Map legacy emoji keys if already saved in IndexedDB
  '📐': Compass,
  '⚡': Zap,
  '🌸': Flower2,
  '🧠': Brain,
  '🎧': Headphones,
  '🧪': FlaskConical,
  '🌍': Globe,
  '💻': Code2,
  '🎨': Palette,
  '📚': BookOpen,
};

export function FolderIcon({ icon, className = 'w-4 h-4' }) {
  const Icon = ICON_MAP[icon] || Folder;
  return <Icon className={className} />;
}
