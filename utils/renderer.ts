const dexLabels = ["", "（活动）", "（海底）", "（乐陶陶）"];

export const renderId = (index: number) =>
  `${(index % 10000).toString().padStart(3, "0")}${dexLabels[Math.floor(index / 10000)]}`;
