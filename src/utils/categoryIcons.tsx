import React from 'react';
import {
  UtensilsCrossed,
  BookOpen,
  BusFront,
  Coffee,
  Laptop,
  GraduationCap,
  Dumbbell,
  Gamepad2,
  ShoppingBag,
  Music,
  Film,
  Heart,
  Tag,
  ShieldCheck,
  IndianRupee,
  Sparkles,
  Wifi,
  Package,
  Car,
} from 'lucide-react';

export const AVAILABLE_CATEGORY_ICONS = [
  { name: 'UtensilsCrossed', label: 'Food & Snacks', component: UtensilsCrossed },
  { name: 'Coffee', label: 'Cafe & Drinks', component: Coffee },
  { name: 'BookOpen', label: 'Books & Stationery', component: BookOpen },
  { name: 'BusFront', label: 'Commute & Travel', component: BusFront },
  { name: 'Laptop', label: 'Tech & Gadgets', component: Laptop },
  { name: 'GraduationCap', label: 'College & Fees', component: GraduationCap },
  { name: 'Dumbbell', label: 'Gym & Sports', component: Dumbbell },
  { name: 'Gamepad2', label: 'Gaming & Fun', component: Gamepad2 },
  { name: 'ShoppingBag', label: 'Shopping', component: ShoppingBag },
  { name: 'Music', label: 'Music & Events', component: Music },
  { name: 'Film', label: 'Cinema & OTT', component: Film },
  { name: 'Heart', label: 'Health & Care', component: Heart },
  { name: 'Car', label: 'Cabs & Auto', component: Car },
  { name: 'Package', label: 'Orders & Parcels', component: Package },
];

export const AVAILABLE_CATEGORY_COLORS = [
  { hex: '#0D5C63', label: 'Academic Teal' },
  { hex: '#D97706', label: 'Burnished Gold' },
  { hex: '#10B981', label: 'Emerald Green' },
  { hex: '#EF4444', label: 'Coral Red' },
  { hex: '#8B5CF6', label: 'Violet' },
  { hex: '#0284C7', label: 'Slate Blue' },
  { hex: '#EC4899', label: 'Pink' },
  { hex: '#14B8A6', label: 'Cyan' },
  { hex: '#6366F1', label: 'Indigo' },
  { hex: '#F97316', label: 'Orange' },
];

export function renderCategoryIcon(iconName: string, className: string = 'w-5 h-5'): React.ReactNode {
  switch (iconName) {
    case 'UtensilsCrossed':
      return <UtensilsCrossed className={className} />;
    case 'Coffee':
      return <Coffee className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'BusFront':
      return <BusFront className={className} />;
    case 'Laptop':
      return <Laptop className={className} />;
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Dumbbell':
      return <Dumbbell className={className} />;
    case 'Gamepad2':
      return <Gamepad2 className={className} />;
    case 'ShoppingBag':
      return <ShoppingBag className={className} />;
    case 'Music':
      return <Music className={className} />;
    case 'Film':
      return <Film className={className} />;
    case 'Heart':
      return <Heart className={className} />;
    case 'Car':
      return <Car className={className} />;
    case 'Package':
      return <Package className={className} />;
    case 'IndianRupee':
      return <IndianRupee className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    default:
      return <Tag className={className} />;
  }
}
