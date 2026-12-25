import type { AeroModel } from "../../engine/index.ts";
import type { Setting } from "../types.ts";

/** 前、后底板离地高度 m */
export interface Heights { f: number; r: number }
/** 100% 时的整车数值。面积单位 m²，已经乘过系数 */
export interface WingSpec {
  /** 前后底板都在 measuredAt 这么高时，下压力一共多大 */
  downforceArea: number;
  measuredAt: Heights;
  /** 阻力。几乎不随车高变，所以不分高度 */
  dragArea: number;
  /** 底板在这个高度时下压力最大，更高更低都会变小 */
  best: Heights;
  /** 离最佳高度 x m 时，下压力除以 1 + fade × x²，单位 1/m² */
  fade: Heights;
  /** 前后底板在 shareAt 这么高时，前轴占下压力的几成 0–1 */
  frontShare: number;
  shareAt: Heights;
  /** 前、后底板每升高 1 m，前轴占比变多少。前面降低、后面抬高，下压力都往前移 */
  shareRate: Heights;
  /** 用设定多加 1 m² 的前、后下压力，要多付多少 m² 的阻力 */
  dragCost: Heights;
}

/**
 * 滑块只按百分比放大、缩小各自那根轴的下压力，阻力跟着变；车高决定下压力一共多大、压在哪根轴上。
 * 底板离地越近，从车底流过的空气越快，吸得越紧；太近了空气挤不过去，又变小
 */
export function wingModel(w: WingSpec, { front, rear }: Setting<"wing">): AeroModel {
  const near = (f: number, r: number) => 1 / ((1 + w.fade.f * (f - w.best.f) ** 2) * (1 + w.fade.r * (r - w.best.r) ** 2));
  const most = w.downforceArea / near(w.measuredAt.f, w.measuredAt.r);
  const more = { f: (front / 100 - 1) * w.downforceArea * w.frontShare, r: (rear / 100 - 1) * w.downforceArea * (1 - w.frontShare) };
  const drag = w.dragArea + w.dragCost.f * more.f + w.dragCost.r * more.r;
  return {
    areas(f, r) {
      const total = most * near(f, r), share = w.frontShare + w.shareRate.f * (f - w.shareAt.f) + w.shareRate.r * (r - w.shareAt.r);
      // 只有车身高得不像话时才会碰到这两个数
      const ahead = Math.min(Math.max(share, 0.1), 0.9);
      return { f: (total * ahead * front) / 100, r: (total * (1 - ahead) * rear) / 100, drag };
    },
  };
}
