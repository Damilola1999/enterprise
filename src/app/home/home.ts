import { CommonModule, NgFor } from '@angular/common';
import {
  Component,
  input,
  output,
  signal,
  OnInit,
  AfterViewInit,
  ViewChild,
  ElementRef,
  HostListener,
  computed,
  viewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import ApexCharts from 'apexcharts';

import { FormsModule } from '@angular/forms';
import {
  MetricCard,
  SalesDataPoint,
  TooltipData,
  TimeRange,
  RegionData,
  RevenuePeriod,
  ProductRevenue,
  TopCustomer,
  KpiStatus,
  KpiGoal,
  KpiGoalWithRIng,
  STATUS_COLOR,
  AlertType,
  AlertItem,
  AlertVisual,
  ALERT_STYLES,
} from '../models/universal-model';

@Component({
  selector: 'app-home',
  imports: [CommonModule, FormsModule, NgFor],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  @ViewChild('chartContainer') chartContainer!: ElementRef<HTMLDivElement>;
  @ViewChild('svgChart') svgChart!: ElementRef<SVGSVGElement>;

  // Revenue card
  @ViewChild('chartBox') chartBox!: ElementRef;

  channels = [
    { label: 'Online Store', color: '#ff9f43', percentage: 42.5, value: '$3.58M' },
    { label: 'Marketplace', color: '#2ed8b6', percentage: 24.7, value: '$2.08M' },
    { label: 'Retail Stores', color: '#ff6348', percentage: 18.6, value: '$1.57M' },
    { label: 'Wholesale', color: '#e74c3c', percentage: 9.8, value: '$0.82M' },
    { label: 'Others', color: '#c39bd3', percentage: 4.4, value: '$0.37M' },
  ];

  //top card
  metrics: MetricCard[] = [
    {
      title: 'Total Revenue',
      value: '$ 8.42M',
      change: 18.6,
      changeLabel: 'vs last week',
      isPositive: true,
      iconPath: 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
    },
    {
      title: 'Total Profit',
      value: '$ 2.36M',
      change: 21.4,
      changeLabel: 'vs last week',
      isPositive: true,
      iconPath:
        'M6 2h12v6a6 6 0 0 1-12 0V2zM6 8H4a2 2 0 0 0-2 2v1a6 6 0 0 0 6 6h8a6 6 0 0 0 6-6v-1a2 2 0 0 0-2-2h-2M12 17v5m-4 0h8',
    },
    {
      title: 'Orders',
      value: '12,846',
      change: 15.2,
      changeLabel: 'vs last week',
      isPositive: true,
      iconPath: 'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0',
    },
    {
      title: 'New Customers',
      value: '1,934',
      change: 17.8,
      changeLabel: 'vs last week',
      isPositive: true,
      iconPath:
        'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm14 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
    },
    {
      title: 'Conversion Rate',
      value: '4.35%',
      change: 9.7,
      changeLabel: 'vs last week',
      isPositive: true,
      iconPath: 'M22 11.08V12a10 10 0 1 1-5.93-9.14M22 4 12 14.01l-3-3',
    },
    {
      title: 'Avg. Order Value',
      value: '$ 655',
      change: 12.1,
      changeLabel: 'vs last week',
      isPositive: true,
      iconPath:
        'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z',
    },
  ];

  // calender
  isOpen = signal(false);
  startDate = signal<Date | null>(new Date(2025, 4, 12));
  endDate = signal<Date | null>(new Date(2027, 4, 18));
  hoverDate = signal<Date | null>(null);

  viewMonth = signal(new Date(2026, 5, 11));
  selectingStart = true;

  // profile
  notificationCount = signal(5);
  userName = signal('John Smith');
  userRole = signal('Admin');
  avatarUrl = signal('/admin.png');
  isDropdownOpen = signal(false);

  get formattedRange(): string {
    const s = this.startDate();
    const e = this.endDate();
    if (!s) return 'select range';
    const fmt = (d: Date) =>
      d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return e ? `${fmt(s)} -  ${fmt(e)}` : fmt(s);
  }

  get calendarDays(): (Date | null)[] {
    const year = this.viewMonth().getFullYear();
    const month = this.viewMonth().getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: (Date | null)[] = Array(firstDay).fill(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
    return days;
  }

  prevMonth() {
    const d = this.viewMonth();
    this.viewMonth.set(new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }
  nextMonth() {
    const d = this.viewMonth();
    this.viewMonth.set(new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  selectDay(day: Date) {
    if (this.selectingStart || !this.startDate()) {
      this.startDate.set(day);
      this.endDate.set(null);
      this.selectingStart = false;
    } else {
      if (day < this.startDate()!) {
        this.startDate.set(day);
        this.selectingStart = false;
      } else {
        this.endDate.set(day);
        this.selectingStart = true;
        this.isOpen.set(false);
      }
    }
  }

  isStart(d: Date) {
    return this.startDate()?.toDateString() === d.toDateString();
  }
  isEnd(d: Date) {
    return this.endDate()?.toDateString() === d.toDateString();
  }

  isInRange(d: Date) {
    const s = this.startDate(),
      e = this.endDate() ?? this.hoverDate();
    if (!s || !e) return false;
    const [lo, hi] = s < e ? [s, e] : [e, s];
    return d > lo && d < hi;
  }

  //Signals
  selectedRange = signal<TimeRange>('7 Days');
  isDropOpen = signal(false);
  tooltip = signal<TooltipData>({ label: '', value: 0, x: 0, y: 0, visible: false });

  readonly timeRanges: TimeRange[] = ['7 Days', '30 Days', '90 Days'];

  // Chart dimensions
  padding = { top: 30, right: 30, bottom: 40, left: 70 };
  chartWidth = 500;
  chartHeight = 200;

  // Raw data sets per range
  private readonly dataSets: Record<TimeRange, SalesDataPoint[]> = {
    '7 Days': [
      { date: 'May 12', label: 'May 12', current: 3800000, previous: 2200000 },
      { date: 'May 13', label: 'May 13', current: 3600000, previous: 3700000 },
      { date: 'May 14', label: 'May 14', current: 5200000, previous: 3000000 },
      { date: 'May 15', label: 'May 15', current: 6800000, previous: 4200000 },
      { date: 'May 16', label: 'May 16', current: 7800000, previous: 5800000 },
      { date: 'May 17', label: 'May 17', current: 6200000, previous: 3800000 },
      { date: 'May 18', label: 'May 18', current: 9100000, previous: 6200000 },
    ],
    '30 Days': [
      { date: 'Apr 19', label: 'Apr 19', current: 2100000, previous: 1800000 },
      { date: 'Apr 24', label: 'Apr 24', current: 3400000, previous: 2900000 },
      { date: 'Apr 29', label: 'Apr 29', current: 4700000, previous: 3200000 },
      { date: 'May 4', label: 'May 4', current: 5900000, previous: 4400000 },
      { date: 'May 9', label: 'May 9', current: 5200000, previous: 5100000 },
      { date: 'May 14', label: 'May 14', current: 7100000, previous: 5800000 },
      { date: 'May 18', label: 'May 18', current: 8600000, previous: 6300000 },
    ],
    '90 Days': [
      { date: 'Feb 18', label: 'Feb 18', current: 1500000, previous: 1200000 },
      { date: 'Mar 4', label: 'Mar 4', current: 2800000, previous: 2100000 },
      { date: 'Mar 19', label: 'Mar 19', current: 4100000, previous: 3400000 },
      { date: 'Apr 3', label: 'Apr 3', current: 5300000, previous: 4200000 },
      { date: 'Apr 18', label: 'Apr 18', current: 4800000, previous: 4900000 },
      { date: 'May 3', label: 'May 3', current: 6700000, previous: 5500000 },
      { date: 'May 18', label: 'May 18', current: 9200000, previous: 7100000 },
    ],
  };

  data = computed(() => this.dataSets[this.selectedRange()]);

  yMax = computed(() => {
    const all = this.data().flatMap((d) => [d.current, d.previous]);
    return Math.ceil(Math.max(...all) / 2000000) * 2000000;
  });

  yTicks = computed(() => {
    const max = this.yMax();
    const steps = 5;
    return Array.from({ length: steps + 1 }, (_, i) => (max / steps) * i);
  });

  // SVG path computations
  innerWidth = computed(() => this.chartWidth - this.padding.left - this.padding.right);
  innerHeight = computed(() => this.chartHeight - this.padding.top - this.padding.bottom);

  xScale = computed(() => (index: number) => {
    const count = this.data().length - 1;
    return this.padding.left + (index / count) * this.innerWidth();
  });

  yScale = computed(() => (value: number) => {
    return this.padding.top + this.innerHeight() - (value / this.yMax()) * this.innerHeight();
  });

  currentPath = computed(() => this.buildPath(this.data().map((d) => d.current)));
  previousPath = computed(() => this.buildPath(this.data().map((d) => d.previous)));

  currentAreaPath = computed(() => this.buildAreaPath(this.data().map((d) => d.current)));

  currentPoints = computed(() =>
    this.data().map((d, i) => ({
      x: this.xScale()(i),
      y: this.yScale()(d.current),
      label: d.label,
      value: d.current,
    })),
  );

  previousPoints = computed(() =>
    this.data().map((d, i) => ({
      x: this.xScale()(i),
      y: this.yScale()(d.previous),
    })),
  );

  ngOnInit(): void {
    this.updateVisualization();
  }

  ngAfterViewInit(): void {
    this.updateChartSize();

    const options: ApexCharts.ApexOptions = {
      series: [42.5, 24.7, 18.6, 9.8, 4.4],
      chart: {
        type: 'donut',
        background: 'transparent',
        width: '100%',
      },
      colors: ['#ff9f43', '#2ed8b6', '#ff6348', '#e74c3c', '#c39bd3'],
      legend: { show: false },
      dataLabels: { enabled: false },
      stroke: {
        colors: ['#1c1c1e'],
        width: 2,
      },
      plotOptions: {
        pie: {
          donut: {
            size: '65%',
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: '14px',
                fontWeight: 500,
                color: '#9ca3af',
              },
              value: {
                show: true,
                fontSize: '18px',
                fontWeight: 700,
                color: '#f1f1f1',
              },
            },
          },
        },
      },
      tooltip: {
        enabled: false,
      },
    };

    if (this.chartBox) {
      new ApexCharts(this.chartBox.nativeElement, options).render();
    }
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateChartSize();
  }

  private updateChartSize(): void {
    if (this.chartContainer) {
      const rect = this.chartContainer.nativeElement.getBoundingClientRect();
      this.chartWidth = rect.width || 500;
      this.chartHeight = Math.min(300, rect.width * 0.55);
    }
  }

  private buildPath(values: number[]): string {
    return values
      .map((v, i) => {
        const x = this.xScale()(i);
        const y = this.yScale()(v);
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }

  private buildAreaPath(values: number[]): string {
    const bottom = this.padding.top + this.innerHeight();
    const linePath = this.buildPath(values);
    const last = values.length - 1;
    const firstX = this.xScale()(0);
    const lastX = this.xScale()(last);
    return `${linePath} L ${lastX} ${bottom} L ${firstX} ${bottom} Z`;
  }

  formatYLabel(value: number): string {
    if (value === 0) return '$0';
    return `$${value / 1000000}M`;
  }

  formatTooltipValue(value: number): string {
    return `$${(value / 1000000).toFixed(1)}M`;
  }

  selectRange(range: TimeRange): void {
    this.selectedRange.set(range);
    this.isDropOpen.set(false);
    this.tooltip.set({ ...this.tooltip(), visible: false });
  }

  toggleDropdown(): void {
    this.isDropOpen.update((v) => !v);
  }

  onMouseMove(event: MouseEvent): void {
    const svg = this.svgChart.nativeElement;
    const rect = svg.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;

    const points = this.currentPoints();
    let closest = points[0];
    let minDist = Math.abs(mouseX - points[0].x);

    for (const pt of points) {
      const dist = Math.abs(mouseX - pt.x);
      if (dist < minDist) {
        minDist = dist;
        closest = pt;
      }
    }

    this.tooltip.set({
      label: closest.label,
      value: closest.value,
      x: closest.x,
      y: closest.y,
      visible: true,
    });
  }

  onMouseLeave(): void {
    this.tooltip.update((t) => ({ ...t, visible: false }));
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.dropdown-wrapper')) {
      this.isDropdownOpen.set(false);
    }
  }

  // World-Sales-Map
  selectedRegion: string = 'Worldwide';

  regions: RegionData[] = [
    {
      name: 'North America',
      value: 3.12,
      color: '#FF9D00',
      countries: ['USA', 'Canada', 'Mexico'],
    },
    {
      name: 'Europe',
      value: 2.38,
      color: '#FFA500',
      countries: [
        'UK',
        'France',
        'Germany',
        'Italy',
        'Spain',
        'Poland',
        'Netherlands',
        'Belgium',
        'Switzerland',
      ],
    },
    {
      name: 'Asia Pacific',
      value: 1.94,
      color: '#FFC000',
      countries: [
        'China',
        'Japan',
        'India',
        'Australia',
        'South Korea',
        'Indonesia',
        'Thailand',
        'Vietnam',
      ],
    },
    {
      name: 'South America',
      value: 0.62,
      color: '#FFD700',
      countries: ['Brazil', 'Argentina', 'Chile', 'Colombia', 'Peru'],
    },
    {
      name: 'Middle East & Africa',
      value: 0.38,
      color: '#FFED4E',
      countries: ['UAE', 'Saudi Arabia', 'Egypt', 'Nigeria', 'South Africa', 'Kenya'],
    },
  ];

  filteredRegions: RegionData[] = [];
  minValue: number = 0.38;
  maxValue: number = 3.12;
  selectedRegionColor: string = '';

  regionOptions = [
    { label: 'Worldwide', value: 'Worldwide' },
    { label: 'North America', value: 'North America' },
    { label: 'Europe', value: 'Europe' },
    { label: 'Asia Pacific', value: 'Asia Pacific' },
    { label: 'South America', value: 'South America' },
    { label: 'Middle East & Africa', value: 'Middle East & Africa' },
  ];

  countryRegionMap: { [key: string]: number } = {
    // North America
    USA: 0,
    Canada: 0,
    Mexico: 0,
    // Europe
    UK: 1,
    France: 1,
    Germany: 1,
    Italy: 1,
    Spain: 1,
    Poland: 1,
    Netherlands: 1,
    Belgium: 1,
    Switzerland: 1,
    // Asia Pacific
    China: 2,
    Japan: 2,
    India: 2,
    Australia: 2,
    'South Korea': 2,
    Indonesia: 2,
    Thailand: 2,
    Vietnam: 2,
    // South America
    Brazil: 3,
    Argentina: 3,
    Chile: 3,
    Colombia: 3,
    Peru: 3,
    // Middle East & Africa
    UAE: 4,
    'Saudi Arabia': 4,
    Egypt: 4,
    Nigeria: 4,
    'South Africa': 4,
    Kenya: 4,
  };

  updateVisualization(): void {
    if (this.selectedRegion === 'Worldwide') {
      this.filteredRegions = this.regions;
      this.selectedRegionColor = '';
    } else {
      const region = this.regions.find((r) => r.name === this.selectedRegion);
      this.filteredRegions = region ? [region] : this.regions;
      this.selectedRegionColor = region ? region.color : '';
    }
  }

  getCountryColor(countryName: string): string {
    const regionIndex = this.countryRegionMap[countryName];
    if (regionIndex !== undefined) {
      const region = this.regions[regionIndex];
      if (this.selectedRegion === 'Worldwide') {
        return region.color;
      } else if (this.selectedRegion === region.name) {
        return region.color;
      } else {
        return '#3a3a3a';
      }
    }
    return '#2a2a2a';
  }

  getNormalizedColor(value: number): string {
    const normalized = (value - this.minValue) / (this.maxValue - this.minValue);
    const hue = 30;
    const saturation = 100 - normalized * 30; // Darker when higher
    const lightness = 50 + normalized * 5;
    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  }

  onRegionChange(): void {
    this.updateVisualization();
  }

  // Top product by revenue
  readonly title = signal('Top Product by Revenue');

  readonly periods: RevenuePeriod[] = ['This Week', 'This Month', 'This Quarter', 'This Year'];
  readonly selectedPeriod = signal<RevenuePeriod>('This Week');
  readonly isMenuOpen = signal(false);

  // Mock data per period - swap this for an @Input() or a service call.
  private readonly dataByPeriod: Record<RevenuePeriod, ProductRevenue[]> = {
    'This Week': [
      { label: 'Product A', value: 3.21 },
      { label: 'Product B', value: 2.37 },
      { label: 'Product C', value: 1.56 },
      { label: 'Product D', value: 0.98 },
      { label: 'Product E', value: 0.62 },
    ],
    'This Month': [
      { label: 'Product A', value: 12.4 },
      { label: 'Product B', value: 9.8 },
      { label: 'Product C', value: 6.1 },
      { label: 'Product D', value: 3.9 },
      { label: 'Product E', value: 2.2 },
    ],
    'This Quarter': [
      { label: 'Product A', value: 34.6 },
      { label: 'Product B', value: 27.3 },
      { label: 'Product C', value: 18.9 },
      { label: 'Product D', value: 11.4 },
      { label: 'Product E', value: 7.8 },
    ],
    'This Year': [
      { label: 'Product A', value: 128.5 },
      { label: 'Product B', value: 102.7 },
      { label: 'Product C', value: 71.2 },
      { label: 'Product D', value: 45.3 },
      { label: 'Product E', value: 29.6 },
    ],
  };

  readonly info = computed<ProductRevenue[]>(() => this.dataByPeriod[this.selectedPeriod()]);

  // Highest bar drives the y-axis scale (rounded up to a clean step).
  readonly axisMax = computed(() => {
    const max = Math.max(...this.info().map((d) => d.value));
    const step = this.axisStep();
    return Math.ceil(max / step) * step;
  });

  readonly axisStep = computed(() => {
    const max = Math.max(...this.info().map((d) => d.value));
    if (max <= 5) return 1;
    if (max <= 20) return 5;
    if (max <= 60) return 10;
    return 50;
  });

  readonly axisTicks = computed(() => {
    const max = this.axisMax();
    const step = this.axisStep();
    const ticks: number[] = [];
    for (let v = max; v >= 0; v -= step) {
      ticks.push(v);
    }
    return ticks;
  });

  toggleMenu(): void {
    this.isMenuOpen.set(!this.isMenuOpen());
  }

  selectPeriod(period: RevenuePeriod): void {
    this.selectedPeriod.set(period);
    this.isMenuOpen.set(false);
  }

  barHeightPercent(value: number): number {
    const max = this.axisMax();
    return max === 0 ? 0 : (value / max) * 100;
  }

  formatCurrency(value: number): string {
    return `$${value.toFixed(2)}M`;
  }

  formatAxisLabel(value: number): string {
    if (value == 0) return '$0';
    return `$${value}M`;
  }

  // Bars are colored by rank: top bar gets the strongest accent, tapering down,
  // with the 4th bar (Product D in the reference design) called out as a
  // semantic "attention" color.
  barColorClass(index: number, total: number): string {
    if (index === total - 2) {
      return 'bar--alert';
    }
    const rank = index + 1;
    return `bar--rank-${Math.min(rank, 5)}`;
  }

  customers = input<TopCustomer[]>([
    {
      name: 'Acme Corporation',
      revenue: '$680K',
      orders: 923,
      initials: 'A',
      accentColor: '#4DA3FF',
    },
    {
      name: 'Globex Corporation',
      revenue: '$512K',
      orders: 784,
      initials: '◎',
      accentColor: '#1F2430',
    },
    {
      name: 'Innotech Solutions',
      revenue: '$443K',
      orders: 612,
      initials: '◆',
      accentColor: '#F2A93B',
    },
    {
      name: 'Stark Industries',
      revenue: '$389K',
      orders: 531,
      initials: 'S',
      accentColor: '#3A4250',
    },
    {
      name: 'Wayne Enterprises',
      revenue: '$321K',
      orders: 482,
      initials: 'W',
      accentColor: '#3A4250',
    },
  ]);

  // KPI-Goal
  readonly radius = 42;
  readonly strokeWidth = 8;

  goals = input<KpiGoal[]>([
    { label: 'Revenue', percent: 84, current: '$8.42M', target: '$10M', status: 'at-risk' },
    { label: 'Profit', percent: 79, current: '$2.36M', target: '$3M', status: 'on-track' },
    { label: 'New Customers', percent: 92, current: '1,934', target: '2,100', status: 'at-risk' },
    { label: 'Orders', percent: 76, current: '12,846', target: '16,800', status: 'behind' },
  ]);

  // Pre-computes ring math + color so the template has zero logic
  ringData = computed<KpiGoalWithRIng[]>(() => {
    const circumference = 2 * Math.PI * this.radius;
    return this.goals().map((goal) => ({
      ...goal,
      circumference,
      dashOffset: circumference - (goal.percent / 100) * circumference,
      colorVar: STATUS_COLOR[goal.status],
    }));
  });

  legend: { label: string; color: string }[] = [
    { label: 'OnTrack', color: STATUS_COLOR['on-track'] },
    { label: 'At Risk', color: STATUS_COLOR['at-risk'] },
    { label: 'Behind', color: STATUS_COLOR['behind'] },
  ];

  alerts = input<AlertItem[]>([
    { type: 'danger', message: 'Revenue for South America decreased by 15%', time: '10:15 AM' },
    { type: 'warning', message: 'High return rate for Product D (8.7%)', time: '09:48 AM' },
    { type: 'info', message: 'New customer signups increased by 20%', time: '09:30 AM' },
    { type: 'success', message: 'Monthly sales target 84% achieved', time: '08:50 AM' },
  ]);

  viewAll = output<void>();

  styleFor(type: AlertType): AlertVisual {
    return ALERT_STYLES[type];
  }

  onViewAll(): void {
    this.viewAll.emit();
  }
}
