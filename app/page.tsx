"use client";

import { useState } from "react";
import SettingsPanel from "../components/SettingsPanel";
import CanvasRenderer from "../components/CanvasRenderer";

const Home = () => {
  const [roadWidth, setRoadWidth] = useState(520);
  const [carSpeed, setCarSpeed] = useState(220);
  const [showHelp, setShowHelp] = useState(true);
  const [obsSpacing, setObsSpacing] = useState(400);
  const [obsMovingPercent, setObsMovingPercent] = useState(25);
  return (
    <div className="fixed inset-0">
      <CanvasRenderer
        roadWidth={roadWidth}
        carSpeed={carSpeed}
        obsOpts={{ spacing: obsSpacing, movingProb: obsMovingPercent / 100 }}
      />
      <SettingsPanel
        roadWidth={roadWidth}
        setRoadWidth={setRoadWidth}
        carSpeed={carSpeed}
        setCarSpeed={setCarSpeed}
        obsSpacing={obsSpacing}
        setObsSpacing={setObsSpacing}
        obsMovingPercent={obsMovingPercent}
        setObsMovingPercent={setObsMovingPercent}
      />
      {showHelp && (
        <div className="absolute top-4 right-4 bg-black/40 text-white rounded-md p-3 text-sm">
          <div className="font-medium">Controls</div>
          <div className="mt-2">ArrowLeft / ArrowRight to steer</div>
          <div className="mt-1">? to toggle help</div>
        </div>
      )}
    </div>
  );
};

export default Home;
