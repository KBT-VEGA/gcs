import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "./ThemeToggle";
import { useState, useEffect } from "react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

type Telemetry = {
  altitude: number;
  velocity: number;
  temperature: number;
  battery: number;
  pressure: number;
  rssi: number;
  packets: number;
};

type Attitude = {
  roll: number;
  pitch: number;
  yaw: number;
};

type Position = { lat: number; lng: number };

type ChartDataPoint = {
  time: string;
  timestamp: number;
  altitude: number;
  temperature: number;
  battery: number;
  rssi: number;
  velocity: number;
  pressure: number;
};

const chartConfig = {
  altitude: {
    label: "Altitude",
    color: "#3b82f6",
  },
  temperature: {
    label: "Temperature",
    color: "#ef4444",
  },
  battery: {
    label: "Battery",
    color: "#22c55e",
  },
  rssi: {
    label: "RSSI",
    color: "#f59e0b",
  },
  velocity: {
    label: "Velocity",
    color: "#8b5cf6",
  },
  pressure: {
    label: "Pressure",
    color: "#06b6d4",
  },
};

export function Sidebar(props: {
  telemetry: Telemetry;
  attitude: Attitude;
  position: Position;
  missionPhase?: string;
}) {
  const { telemetry, attitude, position, missionPhase = "unknown" } = props;

  // State to store chart data history
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);

  // Update chart data when telemetry changes
  useEffect(() => {
    const now = Date.now();
    const newDataPoint: ChartDataPoint = {
      time: new Date(now).toLocaleTimeString(),
      timestamp: now,
      altitude: telemetry.altitude,
      temperature: telemetry.temperature,
      battery: telemetry.battery,
      rssi: telemetry.rssi,
      velocity: telemetry.velocity,
      pressure: telemetry.pressure,
    };

    setChartData((prevData) => {
      const newData = [...prevData, newDataPoint];
      // Keep only the last 20 data points for better performance and readability
      return newData.length > 20 ? newData.slice(-20) : newData;
    });
  }, [telemetry]);

  return (
    <aside className="hidden w-80 shrink-0 border-r bg-card p-3 md:block">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">CanSat Dashboard</h2>
        <div className="flex items-center gap-2">
          <Badge variant="secondary" className="text-green-400">
            Live
          </Badge>
          <ThemeToggle />
        </div>
      </div>
      <Separator className="my-3" />

      <Tabs defaultValue="telemetry">
        <TabsList className="grid grid-cols-3">
          <TabsTrigger value="telemetry">Telemetry</TabsTrigger>
          <TabsTrigger value="status">Status</TabsTrigger>
          <TabsTrigger value="graphs">Graphs</TabsTrigger>
        </TabsList>

        <TabsContent value="telemetry" className="mt-3">
          <ScrollArea className="h-[calc(100vh-160px)] pr-2">
            <Card className="p-3 space-y-2">
              <Item
                label="Latitude"
                value={position.lat.toFixed(6)}
                suffix="°"
              />
              <Item
                label="Longitude"
                value={position.lng.toFixed(6)}
                suffix="°"
              />
              <Item
                label="Altitude"
                value={telemetry.altitude.toFixed(1)}
                suffix=" m"
              />
              <Item
                label="Velocity"
                value={telemetry.velocity.toFixed(2)}
                suffix=" m/s"
              />
              <Item
                label="Temperature"
                value={telemetry.temperature.toFixed(1)}
                suffix=" °C"
              />
              <Item
                label="Pressure"
                value={telemetry.pressure.toFixed(1)}
                suffix=" hPa"
              />
              <Item
                label="Battery"
                value={telemetry.battery.toFixed(0)}
                suffix="%"
              />
              <Item
                label="RSSI"
                value={telemetry.rssi.toString()}
                suffix=" dBm"
              />
              <Item label="Packets" value={telemetry.packets.toString()} />
            </Card>

            <Card className="mt-3 p-3 space-y-2">
              <h3 className="font-medium">Attitude</h3>
              <Item label="Roll" value={attitude.roll.toFixed(1)} suffix="°" />
              <Item
                label="Pitch"
                value={attitude.pitch.toFixed(1)}
                suffix="°"
              />
              <Item label="Yaw" value={attitude.yaw.toFixed(1)} suffix="°" />
            </Card>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="status" className="mt-3">
          <Card className="p-3 space-y-2">
            <Item
              label="Mission Phase"
              value={
                missionPhase.charAt(0).toUpperCase() + missionPhase.slice(1)
              }
            />
            <Item label="Link" value="OK" />
            <Item label="GNSS" value="Lock" />
            <Item label="IMU" value="OK" />
            <Item label="Thermals" value="Nominal" />
            <Item label="Storage" value="OK" />
          </Card>
        </TabsContent>

        <TabsContent value="graphs" className="mt-3">
          <ScrollArea className="h-[calc(100vh-160px)] pr-2">
            <div className="space-y-4">
              {/* Altitude Chart */}
              <Card className="p-3">
                <div className="text-sm font-medium mb-3">
                  Altitude Over Time
                </div>
                <ChartContainer config={chartConfig} className="h-[200px]">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient
                        id="altitudeGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#3b82f6"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#3b82f6"
                          stopOpacity={0.1}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="altitude"
                      stroke="#3b82f6"
                      fill="url(#altitudeGradient)"
                      strokeWidth={3}
                    />
                  </AreaChart>
                </ChartContainer>
              </Card>

              {/* Temperature Chart */}
              <Card className="p-3">
                <div className="text-sm font-medium mb-3">
                  Temperature Trend
                </div>
                <ChartContainer config={chartConfig} className="h-[180px]">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      stroke="#ef4444"
                      strokeWidth={3}
                      dot={{
                        r: 4,
                        fill: "#ef4444",
                        stroke: "#ffffff",
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 6,
                        fill: "#dc2626",
                        stroke: "#ffffff",
                        strokeWidth: 2,
                      }}
                    />
                  </LineChart>
                </ChartContainer>
              </Card>

              {/* Battery Level Chart */}
              <Card className="p-3">
                <div className="text-sm font-medium mb-3">Battery Level</div>
                <ChartContainer config={chartConfig} className="h-[180px]">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient
                        id="batteryGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#22c55e"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#22c55e"
                          stopOpacity={0.2}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Area
                      type="monotone"
                      dataKey="battery"
                      stroke="#22c55e"
                      fill="url(#batteryGradient)"
                      strokeWidth={3}
                    />
                  </AreaChart>
                </ChartContainer>
              </Card>

              {/* Signal Strength Chart */}
              <Card className="p-3">
                <div className="text-sm font-medium mb-3">
                  Signal Strength (RSSI)
                </div>
                <ChartContainer config={chartConfig} className="h-[180px]">
                  <BarChart data={chartData}>
                    <defs>
                      <linearGradient
                        id="rssiGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={1} />
                        <stop
                          offset="95%"
                          stopColor="#f59e0b"
                          stopOpacity={0.6}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey="time"
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: "#64748b" }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="rssi"
                      fill="url(#rssiGradient)"
                      stroke="#f59e0b"
                      strokeWidth={1}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              </Card>
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </aside>
  );
}

function Item(props: {
  label: string;
  value: string | number;
  suffix?: string;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{props.label}</span>
      <span className="font-medium">
        {props.value}
        {props.suffix ?? ""}
      </span>
    </div>
  );
}
