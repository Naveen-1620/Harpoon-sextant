param(
    [ValidateRange(1, 100)]
    [int]$Count = 20
)

$ErrorActionPreference = "Stop"

& git rev-parse --is-inside-work-tree *> $null
if ($LASTEXITCODE -ne 0) {
    throw "The current directory is not inside a Git repository."
}

for ($phase = 1; $phase -le $Count; $phase++) {
    $message = "Phase {0}: Development milestone" -f $phase

    & git -c user.name="Copilot" -c user.email="223556219+Copilot@users.noreply.github.com" `
        commit --allow-empty `
        -m $message `
        -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"

    if ($LASTEXITCODE -ne 0) {
        throw "Git commit failed at phase $phase."
    }
}

Write-Host "Created $Count phase commit(s)."
