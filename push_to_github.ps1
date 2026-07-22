#!/usr/bin/env pwsh
# ================================================================
# UNIFIED Gov Platform - GitHub Push Script
# ================================================================
# Usage: Right-click this file → Run with PowerShell
#    OR: powershell -ExecutionPolicy Bypass -File .\push_to_github.ps1
#
# BEFORE RUNNING:
#   1. Create a new repo on GitHub (do NOT initialize with README)
#   2. Copy the repo URL (HTTPS or SSH) and paste it below
#   3. Make sure git is installed and you're logged in (gh auth login)
# ================================================================

# ---------------------------------------------------------------
# EDIT THIS LINE — paste your GitHub repo URL here
# ---------------------------------------------------------------
$GITHUB_REPO_URL = "https://github.com/Mubasshir63/63_UNI_63.git"
# Example SSH:   "git@github.com:YOUR_USERNAME/YOUR_REPO_NAME.git"
# ---------------------------------------------------------------

$PROJECT_ROOT = "D:\Users\Admin\Downloads\UNIFIED"

Write-Host ""
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host "  UNIFIED Gov Platform — GitHub Push Script" -ForegroundColor Cyan
Write-Host "================================================================" -ForegroundColor Cyan
Write-Host ""

# Validate placeholder
if ($GITHUB_REPO_URL -like "*YOUR_USERNAME*") {
    Write-Host "[ERROR] Please edit this script and set your GitHub repo URL first!" -ForegroundColor Red
    Write-Host "        Open push_to_github.ps1 and update the GITHUB_REPO_URL variable." -ForegroundColor Yellow
    exit 1
}

# Check git is available
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Git is not installed or not in PATH." -ForegroundColor Red
    Write-Host "        Download from: https://git-scm.com/downloads" -ForegroundColor Yellow
    exit 1
}

Set-Location $PROJECT_ROOT

# ---------------------------------------------------------------
# Step 1: Initialize git repo if not already done
# ---------------------------------------------------------------
Write-Host "[1/6] Checking git repository..." -ForegroundColor Green
if (-not (Test-Path ".git")) {
    git init
    Write-Host "      Git repository initialized." -ForegroundColor Gray
} else {
    Write-Host "      Git repository already exists." -ForegroundColor Gray
}

# ---------------------------------------------------------------
# Step 2: Set default branch to main
# ---------------------------------------------------------------
Write-Host "[2/6] Setting default branch to 'main'..." -ForegroundColor Green
git checkout -b main 2>$null
if ($LASTEXITCODE -ne 0) {
    git branch -M main 2>$null
}

# ---------------------------------------------------------------
# Step 3: Configure remote
# ---------------------------------------------------------------
Write-Host "[3/6] Configuring remote 'origin'..." -ForegroundColor Green
$remoteExists = git remote get-url origin 2>$null
if ($remoteExists) {
    Write-Host "      Remote 'origin' already set. Updating URL..." -ForegroundColor Gray
    git remote set-url origin $GITHUB_REPO_URL
} else {
    git remote add origin $GITHUB_REPO_URL
}
Write-Host "      Remote: $GITHUB_REPO_URL" -ForegroundColor Gray

# ---------------------------------------------------------------
# Step 4: Stage all files
# ---------------------------------------------------------------
Write-Host "[4/6] Staging all project files..." -ForegroundColor Green
git add .
$staged = git diff --cached --stat
if (-not $staged) {
    Write-Host "      Nothing new to stage. Working tree clean." -ForegroundColor Yellow
} else {
    Write-Host "      Files staged successfully." -ForegroundColor Gray
    Write-Host ""
    Write-Host "--- Staged files summary ---" -ForegroundColor DarkGray
    git diff --cached --stat
    Write-Host "----------------------------" -ForegroundColor DarkGray
}

# ---------------------------------------------------------------
# Step 5: Commit
# ---------------------------------------------------------------
Write-Host ""
Write-Host "[5/6] Creating commit..." -ForegroundColor Green
$commitMsg = "chore: initial commit - UNIFIED Gov Platform monorepo

- gov_unified-main: React + Vite + TypeScript frontend
- unified_backend-main: Node.js + Express + Prisma backend
- govunified-main: FastAPI AI/ML service (RAG, TTS, STT, Kafka)
- Root README, .gitignore, launch scripts"

git commit -m $commitMsg 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "      Nothing to commit (already committed)." -ForegroundColor Yellow
}

# ---------------------------------------------------------------
# Step 6: Push to GitHub
# ---------------------------------------------------------------
Write-Host "[6/6] Pushing to GitHub..." -ForegroundColor Green
Write-Host "      This may open a browser for authentication." -ForegroundColor DarkGray
git push -u origin main --force

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "================================================================" -ForegroundColor Green
    Write-Host "  SUCCESS! Your project is now live on GitHub:" -ForegroundColor Green
    Write-Host "  $($GITHUB_REPO_URL -replace '\.git$','')" -ForegroundColor Cyan
    Write-Host "================================================================" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "================================================================" -ForegroundColor Red
    Write-Host "  PUSH FAILED. Common fixes:" -ForegroundColor Red
    Write-Host "  1. Run: git config --global user.email 'you@example.com'" -ForegroundColor Yellow
    Write-Host "     Then: git config --global user.name  'Your Name'" -ForegroundColor Yellow
    Write-Host "  2. For HTTPS: run 'gh auth login' or use a Personal Access Token" -ForegroundColor Yellow
    Write-Host "  3. For SSH:   run 'ssh -T git@github.com' to verify SSH key" -ForegroundColor Yellow
    Write-Host "================================================================" -ForegroundColor Red
    exit 1
}
