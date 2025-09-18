export type AgentState = { weights: number[]; lr: number };

export const createAgent = (state?: AgentState) => {
  const s: AgentState = state ?? { weights: [0, 0, 0, 0], lr: 0.002 };
  const predict = (features: number[]) => {
    let sum = 0;
    for (let i = 0; i < s.weights.length && i < features.length; i++)
      sum += s.weights[i] * features[i];
    const steer = Math.tanh(sum);
    return steer;
  };
  const update = (features: number[], action: number, reward: number) => {
    for (let i = 0; i < s.weights.length && i < features.length; i++) {
      s.weights[i] += s.lr * reward * features[i] * action;
    }
    for (let i = 0; i < s.weights.length; i++) s.weights[i] *= 0.999;
  };
  const toJSON = () => ({ weights: s.weights, lr: s.lr });
  const loadFromServer = async () => {
    try {
      const r = await fetch("/api/ai/load");
      if (!r.ok) return;
      const j = await r.json();
      s.weights = j.weights ?? s.weights;
      s.lr = j.lr ?? s.lr;
    } catch (e) {}
  };
  const saveToServer = async () => {
    try {
      await fetch("/api/ai/save", {
        method: "POST",
        body: JSON.stringify(toJSON()),
      });
    } catch (e) {}
  };
  return { predict, update, toJSON, loadFromServer, saveToServer };
};
