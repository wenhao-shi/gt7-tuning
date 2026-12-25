import type { BunPlugin } from "bun";

/** 用到的字体。KaTeX 自带 20 种，每种三个格式，全打包进来样式文件会有 1.4 MB；这里只留公式里真的用到的，只要 woff2 */
const FONTS = /KaTeX_(Main-Regular|Main-Bold|Math-Italic|Size[1-4]-Regular)\b/;

/** 开发（bunfig.toml）和打包（build.ts）都用它。只改 KaTeX 自己的样式文件 */
const katexFonts: BunPlugin = {
  name: "katex-fonts",
  setup(build) {
    build.onLoad({ filter: /katex[\\/]dist[\\/]katex\.min\.css$/ }, async ({ path }) => {
      const css = await Bun.file(path).text();
      const contents = css.replace(/@font-face\{[^}]*\}/g, (face) => (FONTS.test(face) ? face.replace(/,url\([^)]*\.(woff|ttf)\) format\("[^"]*"\)/g, "") : ""));
      return { contents, loader: "css" };
    });
  },
};
export default katexFonts;
