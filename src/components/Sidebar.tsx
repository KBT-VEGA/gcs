import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ThemeToggle } from "./ThemeToggle";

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

export function Sidebar(props: {
  telemetry: Telemetry;
  attitude: Attitude;
  position: Position;
}) {
  const { telemetry, attitude, position } = props;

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
        <TabsList className="grid grid-cols-2">
          <TabsTrigger value="telemetry">Telemetry</TabsTrigger>
          <TabsTrigger value="status">Status</TabsTrigger>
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
            <Item label="Link" value="OK" />
            <Item label="GNSS" value="Lock" />
            <Item label="IMU" value="OK" />
            <Item label="Thermals" value="Nominal" />
            <Item label="Storage" value="OK" />
          </Card>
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
