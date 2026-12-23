# 构建与验证

## 工程标识

| 项目 | 当前值 |
| --- | --- |
| 设备 | vivo WATCH GT，watch-square，390 × 450 |
| 包名 | com.huimou.daylight.watch |
| 路由与 ID | watch926041 / 926041 |
| 版本 | 1.5.1，versionCode 9 |
| 调试包 minPlatformVersion | 1070 |

包名和 ID 是工程开发值。正式发布前请核对平台分配情况。

## 本地测试

在仓库根目录使用 Node.js 20+ 执行 `npm test`。不依赖第三方包。测试中模拟接口异常与健康权限拒绝，日志中的「调用异常」「未获授权 (400)」是预期输出。以测试退出码和 PASS 行判断结果。

测试范围包括全天 1,440 个分钟状态、67 张 PNG 尺寸、电量 0–100%、最近心率筛选、权限与超时、480 次模拟点按、场景恢复和隐藏清理。这些测试不测量真实电池消耗。

## 构建调试包

工程依赖外部蓝河工具链。仅安装 Node.js 能运行测试，无法独立生成 RPK。本次采用 blueos-toolkit 1.9.45-beta.44 和 webpack 5.97.1。使用已配置好的兼容工具链，将下列示例中的路径替换为实际 node_modules 目录。PowerShell 示例仅修改当前会话。

```powershell
$modules = 'D:\BlueOS-Tools\node_modules'
$env:NODE_PATH = $modules
$env:BLUEOS_BOT = Join-Path $modules 'blueos-toolkit\bin\index.js'
npm run build
```

脚本先运行测试，再调用 bot build --copy-preview-image，并检查新生成的 RPK、编译模板尺寸、事件、接口声明和 PNG 一致性。默认调试输出在 dist/watch-square/debug/。调试包采用工具链内置调试签名，不可用作正式签名。

备用入口为 [vivo 蓝河开发套件](https://blueos.vivo.com/develop) 中兼容的 blueos-pack。若选用该入口，可运行 `node scripts/build.mjs "D:\BlueOS-Tools\blueos-pack\bin\index.js"`。该备用路径未在本版本验证。

## 真机验收清单

1. 使用兼容的表盘调试工具传送 RPK。检查本地表盘列表、实际应用、切换后返回。早期版本曾出现首次安装后重启才显示在列表的情况，原因尚未确认。
2. 检查四角裁切、日期、跨日、场景卡片，以及点人物和点时间两种操作。
3. 核对电量、低电量提示、健康权限拒绝及重新授权后的显示。
4. 检查熄屏恢复和连续点按，记录设备固件版本与实际耗电。

## 离线演示

下载 [demo.html](demo.html) 后用浏览器打开。可通过「模拟 9% 电量」「恢复 82% 电量」观察提醒。两个按钮只在网页中提供。
