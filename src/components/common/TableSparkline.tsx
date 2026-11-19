import React from 'react';

interface SparklineProps {
  data?: number[];
  isPositive: boolean;
  width?: number;
  height?: number;
}

export const TableSparkline: React.FC<SparklineProps> = ({
  data = [],
  isPositive,
  width = 120,
  height = 36,
}) => {
  if (!data || data.length < 2) {
    return <div className="w-[120px] h-[36px] bg-[#11141A] rounded animate-pulse" />;
  }

  // Downsample if more than 30 points
  const points = data.length > 30 ? data.filter((_, idx) => idx % Math.ceil(data.length / 30) === 0) : data;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;

  const strokeColor = isPositive ? '#0ECB81' : '#F6465D';
  const fillColor = isPositive ? 'rgba(14, 203, 129, 0.12)' : 'rgba(246, 70, 93, 0.12)';

  const pathCoordinates = points.map((val, idx) => {
    const x = (idx / (points.length - 1)) * width;
    const y = height - ((val - min) / range) * (height - 6) - 3;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const linePath = `M ${pathCoordinates.join(' L ')}`;
  const areaPath = `${linePath} L ${width},${height} L 0,${height} Z`;

  return (
    <svg width={width} height={height} className="overflow-visible" aria-hidden="true">
      <path d={areaPath} fill={fillColor} />
      <path d={linePath} fill="none" stroke={strokeColor} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

export default TableSparkline;
