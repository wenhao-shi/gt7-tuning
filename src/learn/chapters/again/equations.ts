import { eq } from "../../chapter.ts";

/** 编号的式子，按正文里出现的先后 */
export const equations = {
  tilt: eq("approx", "多算一件事，平衡动多少", String.raw`\vdB \approx \underbrace{\frac{\vcr-\vdr}{1+\ver}}_{\text{后轴的极限变几成}} \;-\; \underbrace{\frac{\vcf-\vdf}{1+\vef}}_{\text{前轴的极限变几成}}`),
  worth: eq("approx", "λ 每多一点，平衡动多少", String.raw`\frac{\mathrm d\vB}{\mathrm d\vlam} \approx 8\,\vb\,\vn\,\vm\vg\left(\frac{\vh}{\vT}\right)^{2}`),
};
