import React from "react";

type Props = {
  roadWidth: number;
  setRoadWidth: (v: number) => void;
  carSpeed: number;
  setCarSpeed: (v: number) => void;
  obsSpacing: number;
  setObsSpacing: (v: number) => void;
  obsMovingPercent: number;
  setObsMovingPercent: (v: number) => void;
  aiDrive: boolean;
  setAiDrive: (v: boolean) => void;
  aiTrain: boolean;
  setAiTrain: (v: boolean) => void;
};

const SettingsPanel = ({
  roadWidth,
  setRoadWidth,
  carSpeed,
  setCarSpeed,
  obsSpacing,
  setObsSpacing,
  obsMovingPercent,
  setObsMovingPercent,
  aiDrive,
  setAiDrive,
  aiTrain,
  setAiTrain,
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
      <div className="mt-3 text-xs text-muted-foreground">Obstacles</div>
      <div className="flex items-center gap-2 mt-2">
        <label className="w-24">Spacing</label>
        <input
          id="obs-spacing"
          type="range"
          min={100}
          max={800}
          value={obsSpacing}
          onChange={(e) => setObsSpacing(Number(e.target.value))}
        />
        <div className="w-12 text-right">{obsSpacing}</div>
      </div>
      <div className="flex items-center gap-2 mt-2">
        <label className="w-24">Moving %</label>
        <input
          id="obs-moving"
          type="range"
          min={0}
          max={100}
          value={obsMovingPercent}
          onChange={(e) => setObsMovingPercent(Number(e.target.value))}
        />
        <div className="w-12 text-right">{obsMovingPercent}%</div>
      </div>
      <div className="mt-3 text-xs">AI</div>
      <div className="flex items-center gap-2 mt-2">
        <label className="w-24">AI Drive</label>
        <input
          id="ai-drive"
          type="checkbox"
          checked={aiDrive}
          onChange={(e) => setAiDrive(e.target.checked)}
        />
      </div>
      <div className="flex items-center gap-2 mt-2">
        <label className="w-24">Train</label>
        <input
          id="ai-train"
          type="checkbox"
          checked={aiTrain}
          onChange={(e) => setAiTrain(e.target.checked)}
        />
      </div>
    </div>
  );
};

export default SettingsPanel;
