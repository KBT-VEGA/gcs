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
    altitude: 0, // Start from ground level
    velocity: 25.2,
    temperature: 24.3,
    battery: 82,
    pressure: 987.2,
    rssi: -72,
    packets: 1542,
  });

  // Mission phase tracking
  const [missionTime, setMissionTime] = useState(0); // in seconds
  const [missionPhase, setMissionPhase] = useState<
    "launch" | "ascent" | "apogee" | "descent" | "landed"
  >("launch");

  const [pathHistory, setPathHistory] = useState<
    { lat: number; lng: number }[]
  >([{ lat: 20.0112, lng: 73.7902 }]);

  // Simulate live updates (remove in production)
  React.useEffect(() => {
    const int = setInterval(() => {
      setMissionTime((prev) => prev + 1);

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

      setTelemetry((t) => {
        let newAltitude = t.altitude;
        let newVelocity = t.velocity;
        let phase = missionPhase;

        // Realistic CanSat mission profile
        if (missionTime < 10) {
          // Launch phase (0-10 seconds) - rapid ascent
          phase = "launch";
          newAltitude = t.altitude + 8 + Math.random() * 2; // 8-10 m/s ascent
          newVelocity = 15 + Math.random() * 5;
        } else if (missionTime < 120) {
          // Main ascent phase (10-120 seconds) - steady climb
          phase = "ascent";
          newAltitude = t.altitude + 6 + Math.random() * 2; // 6-8 m/s ascent
          newVelocity = 12 + Math.random() * 3;
        } else if (missionTime < 140) {
          // Near apogee (120-140 seconds) - slowing down
          phase = "apogee";
          newAltitude = t.altitude + 2 + Math.random() * 1; // 2-3 m/s ascent
          newVelocity = Math.max(0, newVelocity - 0.5);
        } else if (missionTime < 300) {
          // Descent phase (140-300 seconds) - falling with parachute
          phase = "descent";
          newAltitude = Math.max(0, t.altitude - 3 - Math.random() * 1); // 3-4 m/s descent
          newVelocity = 8 + Math.random() * 2;
        } else {
          // Landed
          phase = "landed";
          newAltitude = Math.max(0, newAltitude - 0.1); // Settle to ground
          newVelocity = 0;
        }

        setMissionPhase(phase);

        return {
          ...t,
          altitude: newAltitude,
          velocity: newVelocity,
          temperature: t.temperature + (Math.random() - 0.5) * 0.2,
          battery: Math.max(0, t.battery - 0.01),
          pressure: t.pressure + (Math.random() - 0.5) * 0.8,
          rssi: t.rssi + Math.round((Math.random() - 0.5) * 2),
          packets: t.packets + Math.round(Math.random() * 3),
        };
      });
    }, 1000);
    return () => clearInterval(int);
  }, [position.lat, position.lng, missionTime, missionPhase]);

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
          missionPhase={missionPhase}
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
