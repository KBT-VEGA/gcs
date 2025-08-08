import React, { useState } from "react";
import { Sidebar } from "./components/Sidebar";
import { MapPanel } from "./components/MapPanel";
import { OrientationPanel } from "./components/OrientationPanel";
import { ThemeToggle } from "./components/ThemeToggle";
import "./App.css";

export default function App() {
  const [position, setPosition] = useState<{ lat: number; lng: number }>({
    lat: 20.0112,
    lng: 73.7902,
  });

  const [attitude, setAttitude] = useState<{
    roll: number;
    pitch: number;
    yaw: number;
  }>({
    roll: 5,
    pitch: -10,
    yaw: 45,
  });

  const [telemetry, setTelemetry] = useState({
    altitude: 1234.5,
    velocity: 25.2,
    temperature: 24.3,
    battery: 82,
    pressure: 987.2,
    rssi: -72,
    packets: 1542,
  });

  const [pathHistory, setPathHistory] = useState<
    { lat: number; lng: number }[]
  >([{ lat: 20.0112, lng: 73.7902 }]);

  // Simulate live updates (remove in production)
  React.useEffect(() => {
    const int = setInterval(() => {
      const newPosition = {
        lat: position.lat + (Math.random() - 0.5) * 0.0008,
        lng: position.lng + (Math.random() - 0.5) * 0.0008,
      };

      setPosition(newPosition);

      setAttitude((a) => ({
        roll: (a.roll + (Math.random() - 0.5) * 3) % 360,
        pitch: (a.pitch + (Math.random() - 0.5) * 3) % 360,
        yaw: (a.yaw + (Math.random() - 0.5) * 3) % 360,
      }));
      setTelemetry((t) => ({
        ...t,
        altitude: Math.max(0, t.altitude + (Math.random() - 0.5) * 5),
        velocity: Math.max(0, t.velocity + (Math.random() - 0.5) * 0.6),
        temperature: t.temperature + (Math.random() - 0.5) * 0.2,
        battery: Math.max(0, t.battery - 0.01),
        pressure: t.pressure + (Math.random() - 0.5) * 0.8,
        rssi: t.rssi + Math.round((Math.random() - 0.5) * 2),
        packets: t.packets + Math.round(Math.random() * 3),
      }));
    }, 1000);
    return () => clearInterval(int);
  }, [position.lat, position.lng]);

  // Separate effect to track position changes and update path history
  React.useEffect(() => {
    setPathHistory((prevPath) => {
      const lastPoint = prevPath[prevPath.length - 1];

      // Calculate distance from last point to avoid adding duplicate/very close points
      if (lastPoint) {
        // Calculate distance in degrees (rough approximation)
        const distance = Math.sqrt(
          Math.pow(position.lat - lastPoint.lat, 2) +
            Math.pow(position.lng - lastPoint.lng, 2)
        );

        // Only add point if it's moved a significant distance (0.00001 degrees ≈ 1 meter)
        if (distance <= 0.00001) {
          return prevPath; // No change
        }
      }

      const newPath = [...prevPath, position];
      // Limit path history to last 1000 points to prevent memory issues
      return newPath.length > 1000 ? newPath.slice(-1000) : newPath;
    });
  }, [position]);

  const clearPath = () => {
    setPathHistory([position]);
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-background text-foreground">
      <div className="flex h-full">
        <Sidebar
          telemetry={telemetry}
          attitude={attitude}
          position={position}
        />
        <main className="flex-1 p-3 md:p-4 lg:p-6">
          {/* Theme toggle for mobile devices */}
          <div className="mb-3 flex justify-end md:hidden">
            <ThemeToggle />
          </div>
          <div className="grid h-full grid-rows-2 gap-3 md:gap-4 lg:gap-6 xl:grid-cols-2 xl:grid-rows-1">
            <MapPanel
              position={position}
              pathHistory={pathHistory}
              onRecenter={(coords) => setPosition(coords)}
              onClearPath={clearPath}
            />
            <OrientationPanel attitude={attitude} />
          </div>
        </main>
      </div>
    </div>
  );
}
