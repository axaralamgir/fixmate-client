import {
  AirVent,
  Laptop,
  Refrigerator,
  Smartphone,
  Tv,
  WashingMachine,
  Wrench,
  Zap,
} from "lucide-react";

const CATEGORY_ICONS = {
  Smartphone,
  "Laptop & PC": Laptop,
  AC: AirVent,
  Refrigerator,
  TV: Tv,
  "Washing Machine": WashingMachine,
  Electrical: Zap,
};

export default function CategoryIcon({ category, className }) {
  const Icon = CATEGORY_ICONS[category] ?? Wrench;
  return <Icon aria-hidden="true" className={className} />;
}
