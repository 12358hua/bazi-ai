@echo off
chcp 65001 >nul
echo ╔════════════════════════════════════════════╗
echo ║     八字算命应用 - 启动脚本                 ║
echo ╚════════════════════════════════════════════╝
echo.

echo [1/3] 启动后端服务...
start "八字算命 - 后端" cmd /k "cd /d %~dp0server && node index.js"
timeout /t 2 >nul

echo [2/3] 启动前端开发服务器...
start "八字算命 - 前端" cmd /k "cd /d %~dp0client && npm run dev"
timeout /t 2 >nul

echo.
echo ╔════════════════════════════════════════════╗
echo ║     服务已启动！                            ║
echo ║     后端：http://localhost:3000            ║
echo ║     前端：http://localhost:5173            ║
echo ╚════════════════════════════════════════════╝
echo.
echo 按任意键关闭此窗口（不会影响服务运行）
pause >nul
