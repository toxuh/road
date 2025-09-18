import React from "react";

type Props = {
  roadWidth: number;
  setRoadWidth: (v: number) => void;
  carSpeed: number;
  setCarSpeed: (v: number) => void;
};

const SettingsPanel = ({
  roadWidth,
  setRoadWidth,
  carSpeed,
  setCarSpeed,
}: Props) => {
  return (
    <div className="absolute left-4 top-4 bg-white/80 dark:bg-black/60 p-3 rounded-md shadow-md text-sm">
      <div className="mb-2 font-medium">Settings</div>
      <div className="flex items-center gap-2 mb-2">
        <label className="w-24">Road width</label>
        <input
          type="range"
          min={300}
          max={800}
          value={roadWidth}
          onChange={(e) => setRoadWidth(Number(e.target.value))}
        />
        <div className="w-12 text-right">{Math.round(roadWidth)}</div>
      </div>
      <div className="flex items-center gap-2">
        <label className="w-24">Speed</label>
        <input
          type="range"
          min={80}
          max={600}
          value={carSpeed}
          onChange={(e) => setCarSpeed(Number(e.target.value))}
        />
        <div className="w-12 text-right">{Math.round(carSpeed)}</div>
      </div>
    </div>
  );
};

export default SettingsPanel;
