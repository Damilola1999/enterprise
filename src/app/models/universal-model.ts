export interface MetricCard {
  title: string;
  value: string;
  change: number;
  changeLabel: string;
  isPositive: boolean;
  iconPath: string;
}

export interface SalesDataPoint {
  date: string;
  label: string;
  current: number;
  previous: number;
}

export interface TooltipData {
  label: string;
  value: number;
  x: number;
  y: number;
  visible: boolean;
}

export type TimeRange = '7 Days' | '30 Days' | '90 Days';

export interface RegionData {
  name: string;
  value: number;
  color: string;
  countries: string[];
}

export interface ProductRevenue {
  label: string;
  value: number;
}

export type RevenuePeriod = 'This Week' | 'This Month' | 'This Quarter' | 'This Year';

export interface TopCustomer {
  name: string;
  revenue: string;
  orders: number;
  logoUrl?: string;
  initials?: string;
  accentColor?: string;
}

export type KpiStatus = 'on-track' | 'at-risk' | 'behind';

export interface KpiGoal {
  label: string;
  percent: number;
  current: string;
  target: string;
  status: KpiStatus;
}

export interface KpiGoalWithRIng extends KpiGoal {
  circumference: number;
  dashOffset: number;
  colorVar: string;
}

export const STATUS_COLOR: Record<KpiStatus, string> = {
  'on-track': '#3DDC73', // green
  'at-risk': '#F2A93B', // amber
  behind: '#F2554C', // red
};

export type AlertType = 'danger' | 'warning' | 'info' | 'success';

export interface AlertItem {
  type: AlertType;
  message: string; // e.g. "Revenue for South America decreased by 15%"
  time: string; // e.g. "10:15 AM"
}

export interface AlertVisual {
  bg: string;
  icon: string; // inline SVG path data keyed by type, rendered in template via switch
}

export const ALERT_STYLES: Record<AlertType, AlertVisual> = {
  danger: { bg: '#F2554C', icon: 'arrow-down' },
  warning: { bg: '#F2A93B', icon: 'triangle' },
  info: { bg: '#F2A93B', icon: 'info' }, // matches screenshot: amber circle, "i" icon
  success: { bg: '#3DDC73', icon: 'check' },
};
