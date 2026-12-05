import React, { useState } from 'react';
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Sector,
} from 'recharts';
import { BudgetCategory } from '../types';
import { formatIndianNumber } from '../utils/formatters';
import { PieChart as PieIcon, Plus, Info, Sparkles } from 'lucide-react';

// Cast Pie for extended Recharts v3 props compatibility
const PieComponent = Pie as any;

interface CategoryPieChartProps {
  categories: BudgetCategory[];
  onOpenAddExpense?: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  canteen: '#0D5C63',      // Academic Teal
  commute: '#D97706',      // Burnished Gold
  study: '#10B981',        // Emerald Green
  hangouts: '#EF4444',     // Coral Red
  tech: '#8B5CF6',         // Violet
  college_fees: '#0284C7', // Slate Blue
  pocket_money: '#14B8A6',
  scholarship: '#6366F1',
};

// Custom Active Shape for Recharts Pie on hover
const renderActiveShape = (props: any) => {
  const {
    cx,
    cy,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
  } = props;

  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 2}
        outerRadius={outerRadius + 6}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        style={{ filter: 'drop-shadow(0px 3px 6px rgba(0,0,0,0.18))', transition: 'all 0.2s ease-out' }}
      />
    </g>
  );
};

export const CategoryPieChart: React.FC<CategoryPieChartProps> = ({
  categories,
  onOpenAddExpense,
}) => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  // Filter categories that have actual spending (> 0)
  const spentCategories = categories.filter((c) => c.spent > 0);
  const totalSpent = spentCategories.reduce((sum, c) => sum + c.spent, 0);

  // Prepare data array for Recharts PieChart
  const isZeroState = totalSpent === 0;

  const chartData = isZeroState
    ? [
        {
          name: 'Zero Spending',
          key: 'none',
          value: 1,
          color: '#E2E8F0',
          percentage: 0,
          isZeroPlaceholder: true,
        },
      ]
    : spentCategories.map((cat) => ({
        name: cat.name,
        key: cat.key,
        value: cat.spent,
        color: CATEGORY_COLORS[cat.key] || cat.color || '#0D5C63',
        percentage: Math.round((cat.spent / totalSpent) * 100),
        isZeroPlaceholder: false,
      }));

  const activeItem =
    activeIndex !== null && !isZeroState && chartData[activeIndex]
      ? chartData[activeIndex]
      : null;

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      if (data.isZeroPlaceholder) {
        return (
          <div className="bg-[#0F172A] text-white px-3 py-2 rounded-[10px] text-[12px] shadow-lg border border-white/10">
            <p className="font-semibold">Zero Spending Recorded</p>
            <p className="text-slate-300 text-[11px] mt-0.5">All categories are at ₹0</p>
          </div>
        );
      }
      return (
        <div className="bg-[#0F172A] text-white px-3.5 py-2.5 rounded-[12px] shadow-xl border border-white/10 text-[12px] min-w-[150px]">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: data.color }}
            />
            <span className="font-bold text-white text-[13px] truncate">{data.name}</span>
          </div>
          <div className="flex items-baseline justify-between gap-3 text-slate-300">
            <span>Spent:</span>
            <span className="font-bold text-white tabular-nums text-[13px]">
              ₹{formatIndianNumber(data.value)}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-3 text-slate-400 text-[11px] mt-0.5">
            <span>Share:</span>
            <span className="font-semibold text-[#10B981] tabular-nums">
              {data.percentage}% of spend
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="rounded-[20px] p-5 bg-white border border-[#E2E8F0] shadow-card-level-1 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[10px] bg-[#ECFDF5] flex items-center justify-center text-[#0D5C63]">
            <PieIcon className="w-4 h-4 text-[#0D5C63]" />
          </div>
          <div>
            <h3 className="text-[15px] font-semibold text-[#0F172A] leading-tight">
              Spending Distribution
            </h3>
            <p className="text-[12px] text-[#64748B]">
              {isZeroState
                ? 'All categories at ₹0 baseline'
                : `₹${formatIndianNumber(totalSpent)} spent across ${spentCategories.length} ${
                    spentCategories.length === 1 ? 'category' : 'categories'
                  }`}
            </p>
          </div>
        </div>

        {totalSpent > 0 ? (
          <span className="text-[12px] font-bold text-[#0D5C63] bg-[#ECFDF5] px-2.5 py-1 rounded-full tabular-nums">
            ₹{formatIndianNumber(totalSpent)} Total
          </span>
        ) : (
          <span className="text-[11px] font-semibold text-[#64748B] bg-[#F1F5F9] px-2.5 py-1 rounded-full">
            ₹0 Baseline
          </span>
        )}
      </div>

      {/* Main Chart Content */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Recharts Pie Container */}
        <div className="relative shrink-0 w-[240px] h-[240px] flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <PieComponent
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={95}
                paddingAngle={isZeroState ? 0 : chartData.length > 1 ? 3 : 0}
                dataKey="value"
                activeIndex={activeIndex !== null ? activeIndex : undefined}
                activeShape={isZeroState ? undefined : renderActiveShape}
                onMouseEnter={(_: any, index: number) => !isZeroState && setActiveIndex(index)}
                onMouseLeave={() => !isZeroState && setActiveIndex(null)}
                animationDuration={600}
                cursor={isZeroState ? 'default' : 'pointer'}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${entry.key || index}`}
                    fill={entry.color}
                    stroke="#ffffff"
                    strokeWidth={isZeroState ? 1 : 2}
                  />
                ))}
              </PieComponent>
              <Tooltip content={<CustomTooltip />} />
            </RechartsPieChart>
          </ResponsiveContainer>

          {/* Donut Center Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center px-4">
            <span className="text-[10px] font-semibold text-[#64748B] uppercase tracking-wider leading-none mb-1">
              {activeItem ? activeItem.name.split('&')[0].trim() : 'Total Spent'}
            </span>
            <span className="tabular-nums text-[20px] font-extrabold text-[#0F172A] leading-tight">
              ₹{formatIndianNumber(activeItem ? activeItem.value : totalSpent)}
            </span>
            <span className="text-[11px] font-bold text-[#0D5C63] mt-0.5">
              {activeItem
                ? `${activeItem.percentage}% of spend`
                : totalSpent > 0
                ? `${spentCategories.length} Active`
                : '₹0 Baseline'}
            </span>
          </div>
        </div>

        {/* Legend / Category Breakdown */}
        <div className="flex-1 w-full space-y-2">
          {isZeroState ? (
            <div className="py-3 px-4 text-center border-2 border-dashed border-[#E2E8F0] rounded-[16px] bg-[#F8FAFC]">
              <p className="text-[13px] font-bold text-[#0F172A] mb-1">
                Zero Spending Logged Yet
              </p>
              <p className="text-[12px] text-[#64748B] leading-relaxed mb-3">
                Categories are initialized at ₹0. Add an expense to see the Recharts distribution slice appear in real time.
              </p>
              {onOpenAddExpense && (
                <button
                  onClick={onOpenAddExpense}
                  className="h-[36px] px-3.5 rounded-[10px] bg-[#0D5C63] hover:bg-[#094045] text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Record First Expense</span>
                </button>
              )}
            </div>
          ) : (
            spentCategories.map((cat, idx) => {
              const isSelected = activeIndex === idx;
              const fraction = totalSpent > 0 ? (cat.spent / totalSpent) * 100 : 0;
              const color = CATEGORY_COLORS[cat.key] || cat.color || '#0D5C63';

              return (
                <div
                  key={cat.key}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  onClick={() => setActiveIndex(activeIndex === idx ? null : idx)}
                  className={`p-2.5 rounded-[12px] flex items-center justify-between transition-all cursor-pointer border ${
                    isSelected
                      ? 'bg-[#F8FAFC] border-[#0D5C63] shadow-xs scale-[1.01]'
                      : 'border-transparent hover:bg-[#F8FAFC] hover:border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0 shadow-2xs"
                      style={{ backgroundColor: color }}
                    />
                    <span className="text-[13px] font-semibold text-[#0F172A] truncate">
                      {cat.name}
                    </span>
                  </div>

                  <div className="text-right shrink-0 flex items-center gap-2">
                    <span className="tabular-nums font-bold text-[14px] text-[#0F172A]">
                      ₹{formatIndianNumber(cat.spent)}
                    </span>
                    <span className="text-[11px] font-semibold text-[#64748B] bg-[#F1F5F9] px-2 py-0.5 rounded-full tabular-nums">
                      {Math.round(fraction)}%
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
