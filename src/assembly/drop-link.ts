import * as THREE from "three";
import { ball, bellows, bolt, EYE_HALF, lathe, merge, once, rod, type MaterialId } from "../parts/shape.ts";
import { LINK_OUT, type FrameId } from "./linkage.ts";

/* 连杆：两端球头带防尘套，球销横穿刀片端头和下摆臂支座，另一侧用螺母锁紧 */
const joint = (dir: 1 | -1) => once(() => merge([
  lathe([[-0.01, 0.0001], [-0.01, 0.0125], [-0.007, 0.0148], [0.007, 0.0148], [0.0095, 0.012]], 32).rotateZ(Math.PI / 2),
  rod([0, dir * 0.01, 0], [0, dir * 0.034, 0], 0.0095, 0.0068, 20),
]));
const jointBoot = once(() => bellows([-0.0085, 0, 0], [-0.0185, 0, 0], 0.0125, 0.008, 2));
/** seat 为被夹紧零件的远侧面 */
const jointStud = (seat: number) => once(() => merge([
  ball([0, 0, 0], 0.009), rod([0, 0, 0], [-seat - 0.012, 0, 0], 0.005, 0.005, 16),
  lathe([[0, 0.005], [0, 0.0105], [0.002, 0.0105], [0.002, 0.005]], 24).rotateZ(Math.PI / 2).translate(-0.0182, 0, 0),
  bolt([-seat, 0, 0], [-1, 0, 0], 0.0075),
]));
const linkMid = once(() => new THREE.CylinderGeometry(0.0062, 0.0062, 1, 24).translate(0, 0.5, 0));
const jointLow = joint(1), jointTop = joint(-1), studLow = jointStud(0.036), studTop = jointStud(LINK_OUT + EYE_HALF);
export const linkParts: { name: string; frame: FrameId; geo: () => THREE.BufferGeometry; mat: MaterialId }[] = [
  { name: "连杆下球座", frame: "link", geo: jointLow, mat: "forged" }, { name: "连杆上球座", frame: "linkEnd", geo: jointTop, mat: "forged" },
  { name: "连杆下防尘套", frame: "link", geo: jointBoot, mat: "rubber" }, { name: "连杆上防尘套", frame: "linkEnd", geo: jointBoot, mat: "rubber" },
  { name: "连杆下球销", frame: "link", geo: studLow, mat: "zinc" }, { name: "连杆上球销", frame: "linkEnd", geo: studTop, mat: "zinc" },
  { name: "连杆", frame: "linkMid", geo: linkMid, mat: "steel" },
];
