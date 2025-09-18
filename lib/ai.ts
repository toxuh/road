export type AgentState = {
  w1: number[];
  b1: number[];
  w2: number[];
  b2: number;
  lr: number;
};

const rand = (n: number) =>
  Array.from({ length: n }, () => (Math.random() * 2 - 1) * 0.1);

export const createAgent = (state?: Partial<AgentState>) => {
  const inSize = 6;
  const hid = 8;
  const s: AgentState = {
    w1: state?.w1 ?? rand(inSize * hid),
    b1: state?.b1 ?? rand(hid),
    w2: state?.w2 ?? rand(hid),
    b2: state?.b2 ?? 0,
    lr: state?.lr ?? 0.001,
  };
  const forward = (features: number[]) => {
    const h: number[] = [];
    for (let j = 0; j < s.b1.length; j++) {
      let sum = s.b1[j];
      for (let i = 0; i < features.length; i++)
        sum += s.w1[j * features.length + i] * features[i];
      h[j] = Math.tanh(sum);
    }
    let out = s.b2;
    for (let j = 0; j < h.length; j++) out += s.w2[j] * h[j];
    const action = Math.tanh(out);
    return { action, h, out };
  };
  const predict = (features: number[]) => forward(features).action;
  const update = (features: number[], action: number, reward: number) => {
    const f = forward(features);
    const gradOut = (1 - f.action * f.action) * reward;
    for (let j = 0; j < f.h.length; j++) s.w2[j] += s.lr * gradOut * f.h[j];
    s.b2 += s.lr * gradOut;
    for (let j = 0; j < f.h.length; j++) {
      const dh = (1 - f.h[j] * f.h[j]) * s.w2[j] * gradOut;
      for (let i = 0; i < features.length; i++)
        s.w1[j * features.length + i] += s.lr * dh * features[i];
      s.b1[j] += s.lr * dh;
    }
    for (let i = 0; i < s.w1.length; i++) s.w1[i] *= 0.999;
    for (let i = 0; i < s.w2.length; i++) s.w2[i] *= 0.999;
  };
  const toJSON = () => ({ w1: s.w1, b1: s.b1, w2: s.w2, b2: s.b2, lr: s.lr });
  const loadFromServer = async () => {
    try {
      const r = await fetch("/api/ai/load");
      if (!r.ok) return;
      const j = await r.json();
      if (j.w1) s.w1 = j.w1;
      if (j.b1) s.b1 = j.b1;
      if (j.w2) s.w2 = j.w2;
      if (j.b2 !== undefined) s.b2 = j.b2;
      if (j.lr) s.lr = j.lr;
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
