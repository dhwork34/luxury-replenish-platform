@echo off
chcp 65001 > nul
title = 二奢销量预测与补货中台 - 一键部署工具

echo.
echo ============================================================
echo    二奢销量预测与补货中台 - 一键部署工具
echo ============================================================
echo.

echo [1/5] 检查 Node.js 环境...
node --version
if errorlevel 1 (
    echo [错误] 未检测到 Node.js，请先安装: https://nodejs.org
    pause
    exit /b 1
)
echo [✓] Node.js 检查通过
echo.

echo [2/5] 检查项目依赖...
if not exist "node_modules" (
    echo [i] 首次运行，正在安装依赖...
    call npm install
    if errorlevel 1 (
        echo [错误] 依赖安装失败
        pause
        exit /b 1
    )
)
echo [✓] 依赖已就绪
echo.

echo [3/5] 执行生产构建...
call npm run build
if errorlevel 1 (
    echo [错误] 构建失败，请检查代码
    pause
    exit /b 1
)
echo [✓] 构建完成 - dist 目录已生成
echo.

echo [4/5] 准备部署到 Vercel...
echo.
echo ------------------------------------------------------------
echo    请选择部署方式:
echo    [1] Vercel 网页部署（推荐，最简单）
echo    [2] Vercel 命令行部署
echo    [3] Netlify 网页拖拽部署
echo    [4] 仅生成本地预览服务
echo    [0] 退出
echo ------------------------------------------------------------
echo.
set /p choice=请输入选项 [1-4, 0 退出]:

if "%choice%"=="1" goto :vercel_web
if "%choice%"=="2" goto :vercel_cli
if "%choice%"=="3" goto :netlify_drag
if "%choice%"=="4" goto :local_preview
if "%choice%"=="0" goto :exit_echo
echo 无效选项，退出
pause
exit /b 1

:vercel_web
echo.
echo [Vercel 网页部署]
echo ------------------------------------------------------------
echo 步骤:
echo   1. 在浏览器打开: https://vercel.com
echo   2. 用 GitHub 账号登录
echo   3. 点击 "Add New" -^> "Project"
echo   4. 选择此项目对应的 GitHub 仓库
echo   5. 保持默认配置，点击 Deploy
echo   6. 1-2 分钟后获得网址: https://你的项目名.vercel.app
echo.
echo 提示: 如果还没有 GitHub 仓库，此脚本会帮您初始化并推送
echo.
set /p need_git=是否需要初始化 Git 仓库并推送到 GitHub? [y/n]:

if /i "%need_git%"=="y" (
    echo.
    echo 正在初始化 Git 仓库...
    if not exist ".git" (
        git init
    )

    if not exist ".gitignore" (
        echo node_modules > .gitignore
        echo dist >> .gitignore
        echo .DS_Store >> .gitignore
        echo *.log >> .gitignore
    )

    git add .
    git commit -m "feat: 初始化项目 - 二奢销量预测与补货中台"
    echo.
    echo [✓] Git 仓库初始化完成
    echo.
    echo ------------------------------------------------------------
    echo 下一步:
    echo   1. 在 GitHub 创建一个新仓库: https://github.com/new
    echo   2. 复制仓库 HTTPS 地址 (例如: https://github.com/用户名/仓库名.git)
    echo   3. 粘贴到下方:
    echo ------------------------------------------------------------
    echo.
    set /p git_url=请输入您的 GitHub 仓库 HTTPS 地址:

    if not "%git_url%"=="" (
        git remote add origin %git_url%
        git branch -M main
        git push -u origin main
        echo.
        echo [✓] 代码已推送到 GitHub
        echo.
        echo 现在请打开 https://vercel.com 选择该仓库部署
    )
)

echo.
pause
goto :eof

:vercel_cli
echo.
echo [Vercel 命令行部署]
where vercel >nul 2>nul
if errorlevel 1 (
    echo [i] 正在安装 Vercel CLI...
    call npm install -g vercel
    echo [✓] 安装完成
)
echo.
echo [i] 正在启动部署...
vercel --prod
echo.
echo [✓] 部署完成！上方显示的网址就是您的应用地址
pause
goto :eof

:netlify_drag
echo.
echo [Netlify 拖拽部署]
echo ------------------------------------------------------------
echo 最简单的部署方式:
echo   1. 打开: https://app.netlify.com/drop
echo   2. 把项目中的 dist 文件夹拖到网页上
echo   3. 等待上传，立即获得网址
echo.
echo 正在为您打开 dist 文件夹...
explorer dist
echo ------------------------------------------------------------
echo.
echo 提示: 也可以用浏览器打开: https://app.netlify.com/drop
echo.
pause
goto :eof

:local_preview
echo.
echo [本地预览服务]
echo ------------------------------------------------------------
echo 启动本地预览服务器...
call npx serve dist
echo.
pause
goto :eof

:exit_echo
echo.
echo 已退出
pause
