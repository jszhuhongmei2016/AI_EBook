@echo off
chcp 65001 >nul
cd /d "%~dp0"

set PATH=%PATH%;%APPDATA%\npm;%ProgramFiles%\nodejs;%LOCALAPPDATA%\pnpm

:: ───── 检查 Node.js ─────
where node >nul 2>&1
if %errorlevel% neq 0 (
  echo.
  echo  [错误] 未找到 Node.js，请先安装: https://nodejs.org
  goto :end
)

:: ───── 选择包管理器 ─────
where pnpm >nul 2>&1
if %errorlevel% == 0 ( set PKG=pnpm ) else ( set PKG=npm )

:: ───── 检查 .env 文件 ─────
if not exist ".env" (
  echo.
  echo  [提示] 未找到 .env 文件
  echo  请复制 .env.example 为 .env 并填写以下配置：
  echo    NEW_API_BASE  = 你的 new-API 地址
  echo    NEW_API_KEY   = 你的 API Key
  echo    DATABASE_URL  = CockroachDB 连接串
  echo.
  set /p IGNORE=  按回车继续启动（部分功能不可用），或 Ctrl+C 退出：
)

:: ───── 安装依赖 ─────
if not exist "node_modules" (
  echo.
  echo  [安装] 首次运行，正在安装依赖，请稍候…
  %PKG% install
  if %errorlevel% neq 0 (
    echo.
    echo  [错误] 依赖安装失败，请检查网络或 Node.js 版本
    goto :end
  )
)

:: ───── 启动 ─────
echo.
echo  ┌─────────────────────────────────────────┐
echo  │   我的故事星球 · StoryWeave              │
echo  │   访问地址: http://localhost:3000        │
echo  │   设计规范: http://localhost:3000/design │
echo  │   按 Ctrl+C 停止服务                     │
echo  └─────────────────────────────────────────┘
echo.

start /b cmd /c "ping 127.0.0.1 -n 5 >nul && start http://localhost:3000"

%PKG% run dev

:end
pause
