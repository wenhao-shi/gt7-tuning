# GT7 调校实验室

用真实物理和会动的三维画面，讲清楚《Gran Turismo 7》的每一项调校：该往哪边调、为什么、代价是什么。

![整车画面：蓝色是原始设定，红色是改后设定](docs/images/car.jpg)

拖动滑块，就能同时看到三件事：

- **零件**：零件本身怎么受力、怎么变形
- **动态**：两辆车沿同一条路线过弯，各自用到自己极限的同一个比例，差别在哪里
- **转向特性总表**：低速、中速、高速弯的入弯、弯中、出弯，会推头还是甩尾

蓝色始终是原始设定，红色始终是改后设定。

![单件试验台：两根防倾杆移动同样的距离，比较谁更费力](docs/images/bench.jpg)

## 进度

早期开发中。目前完成了**防倾杆**和**自然频率（弹簧）**，其余项目见 [roadmap](docs/roadmap.md)。

## 运行

需要 [Bun](https://bun.sh)。

```
bun install
bun run dev
```

然后打开 http://127.0.0.1:5177 。

## 结果有多可信

- 按公开的车辆动力学计算，不是 GT7 的游戏内部算法。
- 参考车是一辆虚构的前置后驱 GT3。部分数据来自公开手册，其余是假设，[逐项列在这里](docs/reference-car.md)。
- 下压力数值是推断的，限滑差速器的数值是假设（取自一个不是 GT3 的算例），还没有计入车身俯仰和轮胎压缩。改动带来的变化方向比较可靠，具体数字只能粗略参考。

## 文档

- [架构和模块接口](docs/architecture.md)
- [GT7 可调项目清单](docs/gt7-tuning-inventory.md)
- [Demo 的经验](docs/demo-lessons.md)

## 许可证

代码采用 [MIT](LICENSE) 许可证。

本项目由爱好者制作，与 Sony Interactive Entertainment、Polyphony Digital 没有关联。Gran Turismo 及相关名称是其各自所有者的商标。
