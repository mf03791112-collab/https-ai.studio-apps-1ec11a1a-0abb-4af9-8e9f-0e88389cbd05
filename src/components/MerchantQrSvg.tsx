import React, { useMemo } from 'react';
import { generateQrMatrix } from '../utils/merchantScan';

interface MerchantQrSvgProps {
  payload: string;
  size?: number;
  label?: string;
}

export const MerchantQrSvg: React.FC<MerchantQrSvgProps> = ({
  payload,
  size = 176,
  label = 'Merchant payment QR code',
}) => {
  const matrix = useMemo(() => generateQrMatrix(payload), [payload]);
  const gridSize = matrix.length;
  const viewSize = gridSize + 4; // 2-module quiet zone

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
      className="rounded-lg border border-slate-200 bg-white"
    >
      <rect x={0} y={0} width={viewSize} height={viewSize} fill="#ffffff" />
      {matrix.map((row, rIdx) =>
        row.map((filled, cIdx) =>
          filled ? (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={cIdx + 2}
              y={rIdx + 2}
              width={1}
              height={1}
              fill="#0f172a"
            />
          ) : null
        )
      )}
    </svg>
  );
};
