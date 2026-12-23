# 创作来源与使用范围

## 代码

基础工程为 [gao-gao-zai/XiaoheiWatchfaces](https://github.com/gao-gao-zai/XiaoheiWatchfaces)，具体版本为 [0ed3026](https://github.com/gao-gao-zai/XiaoheiWatchfaces/commit/0ed3026dc026be0c9decc683d8f365a9659b49db)，使用其中 watchfaces/day 目录。保留上游 [MIT 许可及版权声明](LICENSE)。

沿用的部分包括表盘生命周期、时间调度、分时框架、电量与健康服务的接入方式和部分边界测试。改造的部分包括 WATCH GT 尺寸与布局、场景起止时间、临时选景与自动恢复、角色周边动效、时间字形、状态图标、低电量提示、多条心率记录择新、预览及构建检查。

## 视觉与协作

人物原画由创作者提供。四套人物姿态以该原画为参考，使用 AI 辅助绘制。创作者提出分时变化和交互方向，参与视觉选择、早期真机测试和迭代反馈。代码、图标、动画素材和测试由 AI 辅助完成。工程未采用上游作者的私人角色、视频或字体素材。

上游许可保留其原有适用范围。本仓库未对新增人物插画另行授予独立转载、改编或商用许可。需要复用相关素材时请先联系创作者。

## 工具

编译采用 blueos-toolkit 1.9.45-beta.44 和 webpack 5.97.1。工具链来自本地 JJong177/fish-watchface 示例配套环境。仓库不附带该工具链、示例工程、开发者私钥或账号配置。
