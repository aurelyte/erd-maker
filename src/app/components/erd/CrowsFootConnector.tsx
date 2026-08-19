import {
  type Cardinality,
  type Point,
  type Rect,
  rectCenter,
  rectEdgePoint,
} from "./entity-data";

interface CrowsFootConnectorProps {
  fromRect: Rect;
  toRect: Rect;
  fromCardinality: Cardinality;
  toCardinality: Cardinality;
  label: string;
  identifying?: boolean;
}

const STROKE_DEFAULT = "var(--foreground)";
const STROKE_IDENTIFYING = "var(--chart-4)";

function renderEndpointMarker(
  point: Point,
  direction: Point,
  cardinality: Cardinality,
  stroke: string,
) {
  const perp = { x: -direction.y, y: direction.x };
  const offsetPoint = (multiplier: number) => ({
    x: point.x + direction.x * multiplier,
    y: point.y + direction.y * multiplier,
  });

  if (cardinality === "one") {
    const center = offsetPoint(12);
    return (
      <line
        x1={center.x + perp.x * 9}
        y1={center.y + perp.y * 9}
        x2={center.x - perp.x * 9}
        y2={center.y - perp.y * 9}
        stroke={stroke}
        strokeWidth={2}
      />
    );
  }

  const spread = 11;
  const foot = offsetPoint(14);
  const circle = offsetPoint(22);

  return (
    <g>
      <line x1={foot.x} y1={foot.y} x2={point.x} y2={point.y} stroke={stroke} strokeWidth={2} />
      <line
        x1={foot.x}
        y1={foot.y}
        x2={point.x + perp.x * spread}
        y2={point.y + perp.y * spread}
        stroke={stroke}
        strokeWidth={2}
      />
      <line
        x1={foot.x}
        y1={foot.y}
        x2={point.x - perp.x * spread}
        y2={point.y - perp.y * spread}
        stroke={stroke}
        strokeWidth={2}
      />
      <circle
        cx={circle.x}
        cy={circle.y}
        r={5}
        fill="var(--card)"
        stroke={stroke}
        strokeWidth={2}
      />
    </g>
  );
}

function calculateUnitVector(from: Point, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy) || 1;
  return { x: dx / length, y: dy / length };
}

export function CrowsFootConnector({
  fromRect,
  toRect,
  fromCardinality,
  toCardinality,
  label,
  identifying,
}: CrowsFootConnectorProps) {
  const stroke = identifying ? STROKE_IDENTIFYING : STROKE_DEFAULT;

  const fromCenter = rectCenter(fromRect);
  const toCenter = rectCenter(toRect);
  const start = rectEdgePoint(fromRect, toCenter);
  const end = rectEdgePoint(toRect, fromCenter);

  const startDir = calculateUnitVector(start, end);
  const endDir = calculateUnitVector(end, start);

  const midpoint = { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };

  return (
    <g>
      {identifying ? (
        <>
          <line
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke={stroke}
            strokeWidth={5}
            opacity={0.35}
          />
          <line
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
            stroke={stroke}
            strokeWidth={2}
          />
        </>
      ) : (
        <line
          x1={start.x}
          y1={start.y}
          x2={end.x}
          y2={end.y}
          stroke={stroke}
          strokeWidth={2}
        />
      )}

      {renderEndpointMarker(start, startDir, fromCardinality, stroke)}
      {renderEndpointMarker(end, endDir, toCardinality, stroke)}

      <g transform={`translate(${midpoint.x}, ${midpoint.y})`}>
        <rect
          x={-(label.length * 3.6 + 8)}
          y={-12}
          width={label.length * 7.2 + 16}
          height={22}
          rx={5}
          fill="var(--card)"
          stroke="var(--border)"
        />
        <text
          x={0}
          y={3}
          textAnchor="middle"
          fill="var(--foreground)"
          fontSize={12}
          fontStyle={identifying ? "italic" : "normal"}
        >
          {label}
        </text>
      </g>
    </g>
  );
}

