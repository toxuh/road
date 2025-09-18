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
  let updates = 0;
  let lastIn = inSize;
  // feature normalization (EMA of mean and squared value)
  let normMean: number[] = Array.from({ length: inSize }, () => 0);
  let normSq: number[] = Array.from({ length: inSize }, () => 1);
  let normBeta = 0.01;
  const eps = 1e-6;
  const ensureNormSize = (n: number) => {
    if (normMean.length === n) return;
    if (normMean.length < n) {
      const add = n - normMean.length;
      normMean = normMean.concat(Array.from({ length: add }, () => 0));
      normSq = normSq.concat(Array.from({ length: add }, () => 1));
    } else {
      normMean = normMean.slice(0, n);
      normSq = normSq.slice(0, n);
    }
  };
  const getNormalized = (features: number[]) => {
    ensureNormSize(features.length);
    const z = new Array(features.length);
    for (let i = 0; i < features.length; i++) {
      const mu = normMean[i];
      const v = Math.max(eps, normSq[i] - mu * mu);
      z[i] = (features[i] - mu) / Math.sqrt(v + eps);
    }
    return z as number[];
  };
  const forward = (features: number[]) => {
    // Ensure weights match current feature length; if not, reinitialize
    const needInit =
      s.b1.length !== hid || s.w2.length !== hid || s.w1.length !== features.length * hid;
    if (needInit) {
      s.w1 = rand(features.length * hid);
      s.b1 = rand(hid);
      s.w2 = rand(hid);
      // keep s.b2 and s.lr as-is
    }
    lastIn = features.length;
    const x = getNormalized(features);
    const h: number[] = [];
    for (let j = 0; j < s.b1.length; j++) {
      let sum = s.b1[j];
      for (let i = 0; i < x.length; i++) sum += s.w1[j * x.length + i] * x[i];
      h[j] = Math.tanh(sum);
    }
    let out = s.b2;
    for (let j = 0; j < h.length; j++) out += s.w2[j] * h[j];
    const action = Math.tanh(out);
    return { action, h, out };
  };
  const predict = (features: number[]) => forward(features).action;
  const update = (features: number[], action: number, reward: number) => {
    // forward uses normalized features
    const f = forward(features);
    const gradOut = (1 - f.action * f.action) * reward;
    for (let j = 0; j < f.h.length; j++) s.w2[j] += s.lr * gradOut * f.h[j];
    s.b2 += s.lr * gradOut;
    // use normalized inputs for w1 updates
    const x = getNormalized(features);
    for (let j = 0; j < f.h.length; j++) {
      const dh = (1 - f.h[j] * f.h[j]) * s.w2[j] * gradOut;
      for (let i = 0; i < x.length; i++) s.w1[j * x.length + i] += s.lr * dh * x[i];
      s.b1[j] += s.lr * dh;
    }
    // small weight decay
    for (let i = 0; i < s.w1.length; i++) s.w1[i] *= 0.999;
    for (let i = 0; i < s.w2.length; i++) s.w2[i] *= 0.999;
    // update normalization EMA stats with raw features
    ensureNormSize(features.length);
    for (let i = 0; i < features.length; i++) {
      normMean[i] = (1 - normBeta) * normMean[i] + normBeta * features[i];
      normSq[i] = (1 - normBeta) * normSq[i] + normBeta * features[i] * features[i];
    }
    updates += 1;
  };
  const toJSON = () => ({
    w1: s.w1,
    b1: s.b1,
    w2: s.w2,
    b2: s.b2,
    lr: s.lr,
    meta: {
      inputSize: lastIn,
      hiddenSize: hid,
      updates,
      version: 2,
      norm: { mean: normMean, sq: normSq, beta: normBeta },
    },
  });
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
      // restore normalization if present
      if (j.meta && j.meta.norm) {
        const nm = j.meta.norm;
        if (Array.isArray(nm.mean)) normMean = nm.mean;
        if (Array.isArray(nm.sq)) normSq = nm.sq;
        if (typeof nm.beta === "number") normBeta = nm.beta;
      }
    } catch {
      /* ignore */
    }
  };
  const saveToServer = async (extra?: Record<string, unknown>) => {
    try {
      await fetch("/api/ai/save", {
        method: "POST",
        body: JSON.stringify({ ...toJSON(), ...(extra ? { extra } : {}) }),
      });
    } catch {
      /* ignore */
    }
  };
  return { predict, update, toJSON, loadFromServer, saveToServer };
};
