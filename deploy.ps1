# 二奢销量预测与补货中台 - 自动部署脚本
# 支持: Vercel / Netlify / 本地预览

$PROJECT_ROOT = $PSScriptRoot
$DIST_DIR = Join-Path $PROJECT_ROOT "dist"

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    Write-Host $Message -ForegroundColor $Color
}

function Show-Banner {
    Write-Host ""
    Write-ColorOutput "============================================================" "Cyan"
    Write-ColorOutput "   二奢销量预测与补货中台 - 自动部署工具" "Yellow"
    Write-ColorOutput "============================================================" "Cyan"
    Write-Host ""
}

function Invoke-Step {
    param(
        [int]$Step,
        [int]$Total,
        [string]$Description,
        [scriptblock]$Action
    )

    Write-ColorOutput "[$Step/$Total] $Description..." "Cyan"
    try {
        & $Action
        Write-ColorOutput "[OK] 完成" "Green"
        Write-Host ""
    } catch {
        Write-ColorOutput "[错误] $($_.Exception.Message)" "Red"
        throw
    }
}

function Test-NodeEnvironment {
    $nodeVersion = node --version 2>$null
    if (-not $nodeVersion) {
        Write-ColorOutput "[错误] 未检测到 Node.js，请先安装: https://nodejs.org" "Red"
        return $false
    }
    Write-ColorOutput "[OK] Node.js $nodeVersion" "Green"
    return $true
}

function Install-Dependencies {
    if (-not (Test-Path (Join-Path $PROJECT_ROOT "node_modules"))) {
        Write-ColorOutput "[i] 首次运行，正在安装项目依赖..." "Yellow"
        Set-Location $PROJECT_ROOT
        npm install
    }
}

function Build-Project {
    Write-ColorOutput "[i] 执行生产构建..." "Yellow"
    Set-Location $PROJECT_ROOT
    npm run build
    if (-not (Test-Path $DIST_DIR)) {
        Write-ColorOutput "[错误] 构建失败，dist 目录未生成" "Red"
        return $false
    }
    Write-ColorOutput "[OK] 构建成功" "Green"
    return $true
}

function Initialize-GitRepo {
    if (-not (Test-Path (Join-Path $PROJECT_ROOT ".git"))) {
        Write-ColorOutput "[i] 初始化 Git 仓库..." "Yellow"
        git init

        $gitignorePath = Join-Path $PROJECT_ROOT ".gitignore"
        if (-not (Test-Path $gitignorePath)) {
            Set-Content -Path $gitignorePath -Value @(
                "node_modules",
                "dist",
                ".DS_Store",
                "*.log"
            ) -Encoding UTF8
        }

        git add .
        git commit -m "feat: 初始化项目 - 二奢销量预测与补货中台"
        Write-ColorOutput "[OK] Git 仓库初始化完成" "Green"
        return $true
    }
    Write-ColorOutput "[OK] 已存在 Git 仓库" "Green"
    return $true
}

function Push-To-GitHub {
    $remotes = git remote 2>$null
    if ($remotes -match "origin") {
        Write-ColorOutput "[OK] 已配置 origin 远程仓库，正在推送..." "Green"
        git push -u origin main
        return $true
    }

    Write-ColorOutput "[i] 需要创建 GitHub 仓库" "Yellow"
    Write-ColorOutput "    1. 在浏览器打开: https://github.com/new" "White"
    Write-ColorOutput "    2. 创建新仓库，复制 HTTPS 地址" "White"
    $gitUrl = Read-Host "    请粘贴 GitHub 仓库 HTTPS 地址 (留空跳过)"

    if ([string]::IsNullOrWhiteSpace($gitUrl)) {
        Write-ColorOutput "[i] 跳过 GitHub 推送" "Yellow"
        return $false
    }

    git remote add origin $gitUrl
    git branch -M main
    git push -u origin main
    Write-ColorOutput "[OK] 代码已推送到 GitHub" "Green"
    return $true
}

function Deploy-To-Vercel-Web {
    Write-ColorOutput "=== Vercel 网页部署 (推荐) ===" "Cyan"
    Write-ColorOutput "1. 在浏览器打开: https://vercel.com" "White"
    Write-ColorOutput "2. 用 GitHub 账号登录" "White"
    Write-ColorOutput "3. 点击 Add New -> Project" "White"
    Write-ColorOutput "4. 选择此项目的 GitHub 仓库" "White"
    Write-ColorOutput "5. 保持默认配置，点击 Deploy" "White"
    Write-ColorOutput "6. 1-2 分钟后获得访问网址: https://你的项目名.vercel.app" "White"
    Write-Host ""

    $answer = Read-Host "是否需要自动初始化 Git 仓库并推送到 GitHub? (y/n)"
    if ($answer -eq "y" -or $answer -eq "Y") {
        Initialize-GitRepo
        Push-To-GitHub
    }

    try {
        Start-Process "https://vercel.com/new"
    } catch {
        Write-ColorOutput "[i] 请手动打开浏览器访问 https://vercel.com" "Yellow"
    }
}

function Deploy-To-Vercel-CLI {
    Write-ColorOutput "=== Vercel 命令行部署 ===" "Cyan"

    $vercelInstalled = Get-Command vercel -ErrorAction SilentlyContinue
    if (-not $vercelInstalled) {
        Write-ColorOutput "[i] 正在安装 Vercel CLI..." "Yellow"
        npm install -g vercel
    }

    Write-ColorOutput "[i] 正在启动 Vercel 部署..." "Yellow"
    Set-Location $PROJECT_ROOT
    vercel --prod
    Write-ColorOutput "[OK] 部署完成！上方显示的网址就是您的应用地址" "Green"
}

function Deploy-To-Netlify-Drag {
    Write-ColorOutput "=== Netlify 拖拽部署 (最简单) ===" "Cyan"
    Write-ColorOutput "1. 在浏览器打开: https://app.netlify.com/drop" "White"
    Write-ColorOutput "2. 把 dist 文件夹拖到网页上" "White"
    Write-ColorOutput "3. 等待上传完成，立即获得网址" "White"
    Write-Host ""
    Write-ColorOutput "[i] 正在为您打开 dist 文件夹..." "Yellow"

    if (Test-Path $DIST_DIR) {
        try {
            Start-Process explorer.exe -ArgumentList $DIST_DIR
        } catch {
            Write-ColorOutput "[i] dist 文件夹路径: $DIST_DIR" "Yellow"
        }
    }

    try {
        Start-Process "https://app.netlify.com/drop"
    } catch {
        Write-ColorOutput "[i] 请手动打开浏览器访问 https://app.netlify.com/drop" "Yellow"
    }
}

function Start-Local-Preview {
    Write-ColorOutput "=== 本地预览服务 ===" "Cyan"
    Write-ColorOutput "[i] 正在启动本地预览服务器..." "Yellow"
    Set-Location $PROJECT_ROOT
    npx serve dist
}

function Show-Menu {
    Write-ColorOutput "请选择部署方式:" "Yellow"
    Write-Host ""
    Write-ColorOutput "  [1] Vercel 网页部署 (推荐，最简单)" "White"
    Write-ColorOutput "  [2] Vercel 命令行部署" "White"
    Write-ColorOutput "  [3] Netlify 网页拖拽部署" "White"
    Write-ColorOutput "  [4] 仅生成本地预览服务" "White"
    Write-ColorOutput "  [0] 退出" "White"
    Write-Host ""
}

# ==================== 主流程 ====================
try {
    Show-Banner

    # 环境检查
    Invoke-Step -Step 1 -Total 4 -Description "检查 Node.js 环境" -Action {
        if (-not (Test-NodeEnvironment)) { throw "Node.js 未安装" }
    }

    # 依赖检查
    Invoke-Step -Step 2 -Total 4 -Description "检查项目依赖" -Action {
        Install-Dependencies
    }

    # 构建
    Invoke-Step -Step 3 -Total 4 -Description "执行生产构建" -Action {
        if (-not (Build-Project)) { throw "构建失败" }
    }

    # 部署方式选择
    Write-ColorOutput "[4/4] 准备部署..." "Cyan"
    Write-Host ""
    Show-Menu

    $choice = Read-Host "请输入选项 [1-4, 0 退出]"

    switch ($choice) {
        "1" { Deploy-To-Vercel-Web }
        "2" { Deploy-To-Vercel-CLI }
        "3" { Deploy-To-Netlify-Drag }
        "4" { Start-Local-Preview }
        "0" { Write-ColorOutput "已退出" "Yellow"; return }
        default { Write-ColorOutput "无效选项" "Red" }
    }

    Write-Host ""
    Write-ColorOutput "=============================================" "Cyan"
    Write-ColorOutput "部署流程完成！" "Green"
    Write-ColorOutput "=============================================" "Cyan"

} catch {
    Write-ColorOutput "`n[错误] 部署失败: $($_.Exception.Message)`n" "Red"
    exit 1
}

Write-Host ""
Read-Host "按回车键退出..."
