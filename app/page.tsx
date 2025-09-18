"use client";

import { useState, useCallback, useEffect } from "react";
import SettingsPanel from "../components/SettingsPanel";
import CanvasRenderer from "../components/CanvasRenderer";

const Home = () => {
  const [roadWidth, setRoadWidth] = useState(520);
  const [carSpeed, setCarSpeed] = useState(220);
  const [showHelp, setShowHelp] = useState(true);
  const [obsSpacing, setObsSpacing] = useState(400);
  const [obsMovingPercent, setObsMovingPercent] = useState(25);
  const [aiDrive, setAiDrive] = useState(false);
  const [aiTrain, setAiTrain] = useState(false);
  const [aiStats, setAiStats] = useState({
    episodes: 0,
    avgReward: 0,
    lastReward: 0,
  });
  const [gameOver, setGameOver] = useState(false);
  const [resetCount, setResetCount] = useState(0);
  const [meters, setMeters] = useState(0);
  const onCrash = useCallback(() => setGameOver(true), []);
  const onDistance = useCallback((m: number) => setMeters(m), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "?") setShowHelp((s) => !s);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <div className="fixed inset-0">
      <CanvasRenderer
        roadWidth={roadWidth}
        carSpeed={carSpeed}
        obsOpts={{ spacing: obsSpacing, movingProb: obsMovingPercent / 100 }}
        onCrash={onCrash}
        onDistance={onDistance}
        resetSignal={resetCount}
        aiDrive={aiDrive}
        aiTrain={aiTrain}
        onStats={(s: any) => setAiStats(s)}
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
        aiDrive={aiDrive}
        setAiDrive={setAiDrive}
        aiTrain={aiTrain}
        setAiTrain={setAiTrain}
      />
      <div className="absolute right-4 top-4 bg-black/60 text-white rounded-md px-3 py-2 text-sm">
        <div className="text-xs">AI episodes: {aiStats.episodes}</div>
        <div className="text-xs">
          avg reward: {aiStats.avgReward.toFixed(2)}
        </div>
        <div className="text-xs">last: {aiStats.lastReward.toFixed(2)}</div>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 top-4 bg-black/60 text-white rounded-md px-3 py-1 text-sm">
        Distance: {meters} m
      </div>
      {gameOver && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-md p-6 w-[320px] text-center">
            <div className="text-xl font-semibold mb-4">You crashed</div>
            <div className="mb-6">Distance: {meters} m</div>
            <button
              className="px-4 py-2 bg-blue-600 text-white rounded"
              onClick={() => {
                setGameOver(false);
                setResetCount((c) => c + 1);
                setMeters(0);
              }}
            >
              Reset
            </button>
          </div>
        </div>
      )}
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
