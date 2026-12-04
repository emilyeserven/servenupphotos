import { CartesianGrid, Cell, Scatter, ScatterChart, XAxis, YAxis, ZAxis } from "recharts";
import { hovered, shortLabel, TOOLTIP_CLASS } from "#routes/graphs/-components/GraphParts";
import { useGraphPick } from "#routes/graphs/-components/GraphPickContext";
import type { GraphPick } from "#routes/graphs/-utils/graph-pick";
import {
  formatValue,
  type Measure,
  type ScatterData,
  type ScatterPoint,
} from "@servenup/graphs-shared/src/utils/graph-data";
import { ChartContainer, ChartTooltip } from "@servenup/portfolio/src/components/ui/chart";

/** The places of an axis's values, 0 up, for its ticks. */
function places(labels: string[]): number[] {
  return labels.map((_, index) => index);
}

/** An axis's reach: half a place past its first and last values, so the dots there aren't cut off. */
function reach(labels: string[]): [number, number] {
  return [-0.5, labels.length - 0.5];
}

/** How an axis writes the value at a place, cut short. */
function label(labels: string[]) {
  return (index: number) => shortLabel(labels[index] ?? "");
}

/** How tall the scatterplot is: room for each y value, and never less than 18rem. */
function plotHeight(rows: number, xSlanted: boolean): number {
  return Math.max(288, rows * 32 + (xSlanted ? 100 : 40));
}

/** A dot as a pick: its x and y values. */
function dotPick(data: ScatterData, point: ScatterPoint | undefined): GraphPick | null {
  if (!point) return null;
  return { x: data.xLabels[point.x] ?? "", y: data.yLabels[point.y] ?? "" };
}

/** Whether the dot is the picked one. */
function isPicked(data: ScatterData, pick: GraphPick, point: ScatterPoint): boolean {
  return pick.x === data.xLabels[point.x] && pick.y === data.yLabels[point.y];
}

/** How faint a dot that isn't picked is, while another is. */
function dotOpacity(data: ScatterData, pick: GraphPick | null, point: ScatterPoint): number {
  if (pick === null) return 0.85;
  return isPicked(data, pick, point) ? 1 : 0.3;
}

/**
 * A scatterplot of two stats: a dot where an x value and a y value meet, as big as how many photos
 * have both, such as Japan and Autumn. The first y value is at the top. Clicking a dot picks it.
 */
export function ScatterGraph({
  data,
  xName,
  yName,
  measure,
}: {
  data: ScatterData;
  xName: string;
  yName: string;
  /** What a dot's size shows: its photos, or its share of its x value's or y value's photos. */
  measure: Measure;
}) {
  const slanted = data.xLabels.length > 6;
  const { pick, onPick } = useGraphPick();
  const pickDot = (_: unknown, index: number) => {
    const picked = dotPick(data, data.points[index]);
    if (picked) onPick(picked);
  };
  return (
    <ChartContainer
      config={{}}
      className="aspect-auto w-full"
      style={{ height: plotHeight(data.yLabels.length, slanted) }}
    >
      <ScatterChart margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid />
        <XAxis
          type="number"
          dataKey="x"
          name={xName}
          domain={reach(data.xLabels)}
          ticks={places(data.xLabels)}
          interval={0}
          tickFormatter={label(data.xLabels)}
          tickLine={false}
          angle={slanted ? -40 : 0}
          textAnchor={slanted ? "end" : "middle"}
          height={slanted ? 84 : 30}
        />
        <YAxis
          type="number"
          dataKey="y"
          name={yName}
          domain={reach(data.yLabels)}
          ticks={places(data.yLabels)}
          interval={0}
          tickFormatter={label(data.yLabels)}
          tickLine={false}
          width={104}
          reversed
        />
        <ZAxis type="number" dataKey="value" range={[40, 900]} />
        <ChartTooltip cursor={false} content={<ScatterTooltip data={data} measure={measure} />} />
        <Scatter
          data={data.points}
          fill="var(--series-1)"
          stroke="var(--card)"
          strokeWidth={2}
          isAnimationActive={false}
          onClick={pickDot}
          className="cursor-pointer"
        >
          {data.points.map((point) => (
            <Cell key={`${point.x}-${point.y}`} fillOpacity={dotOpacity(data, pick, point)} />
          ))}
        </Scatter>
      </ScatterChart>
    </ChartContainer>
  );
}

/** A dot's tooltip: its x and y values, how many photos have both, and its share when the dots show shares. */
function ScatterTooltip({
  data,
  measure,
  ...props
}: {
  data: ScatterData;
  measure: Measure;
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: unknown }>;
}) {
  const point = hovered<ScatterPoint>(props);
  if (!point) return null;
  return (
    <div className={TOOLTIP_CLASS}>
      <div className="font-medium">
        {data.xLabels[point.x]} · {data.yLabels[point.y]}
      </div>
      <div className="text-muted-foreground tabular-nums">
        {point.count.toLocaleString()} photos
      </div>
      {measure !== "count" && (
        <div className="tabular-nums">
          {formatValue(point.value, measure)} of{" "}
          {measure === "series" ? data.yLabels[point.y] : data.xLabels[point.x]}&apos;s
        </div>
      )}
    </div>
  );
}
