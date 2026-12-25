import type { CornerShape } from "../engine/index.ts";

/**
 * 弯道半径、转角、颠簸和连续变向程度都是凭弯道特征估的近似值，
 * 只用来区分弯道类型，不是测绘数据。界面现在用 corners.ts 的三个代表弯，暂时没有用到这里。
 */
export interface TrackCorner extends CornerShape {
  name: string;
  /** 路肩与颠簸 0–1 */
  bump: number;
  /** 紧接着反向变向的程度 0–1 */
  flow: number;
}
export interface Track { id: string; name: string; trait: string; corners: TrackCorner[] }

const c = (name: string, radius: number, angle: number, bump = 0.1, flow = 0): TrackCorner =>
  ({ name, radius, angle, bump, flow });

export const TRACKS: Track[] = [
  {
    id: "suzuka", name: "铃鹿", trait: "高速弯多，前段连续变向",
    corners: [
      c("一、二号弯", 85, 150), c("S 弯", 90, 60, 0.2, 1), c("逆坡弯", 110, 70),
      c("Degner 2", 35, 80, 0.4), c("发卡", 20, 165), c("勺子弯", 70, 150),
      c("130R", 130, 60, 0.2), c("最终减速弯", 18, 80, 0.7, 0.9),
    ],
  },
  {
    id: "nordschleife", name: "纽北", trait: "路面颠簸、起伏大，高速弯多",
    corners: [
      c("Hatzenbach", 70, 70, 0.6, 1), c("Flugplatz", 140, 50, 0.8),
      c("狐狸洞", 140, 45, 0.9, 0.6), c("Adenauer Forst", 25, 110, 0.6, 0.8),
      c("Bergwerk", 50, 120, 0.4), c("Karussell", 32, 165, 1),
      c("Brünnchen", 55, 100, 0.6), c("Pflanzgarten", 120, 60, 0.9, 0.7),
    ],
  },
  {
    id: "monza", name: "蒙扎", trait: "长直道接减速弯，要压路肩",
    corners: [
      c("第一减速弯", 16, 85, 0.8, 1), c("Curva Grande", 140, 70),
      c("第二减速弯", 25, 70, 0.8, 0.9), c("Lesmo 1", 65, 80, 0.2),
      c("Lesmo 2", 55, 70, 0.2), c("Ascari", 90, 60, 0.5, 0.9), c("Parabolica", 110, 165),
    ],
  },
  {
    id: "tsukuba", name: "筑波", trait: "短而慢，发卡弯出弯很关键",
    corners: [
      c("一号弯", 40, 110, 0.2), c("S 弯", 45, 50, 0.3, 0.9), c("第一发卡", 18, 165),
      c("Dunlop", 45, 80, 0.2, 0.5), c("第二发卡", 22, 165), c("最终弯", 90, 165),
    ],
  },
];
