$dir = "c:\Users\steve\Documents\claudewebdeals\fraser-suites-abuja"
$files = Get-ChildItem -Path $dir -Filter "*.html"
foreach ($f in $files) {
    $content = Get-Content -Path $f.FullName -Raw
    $replacement = '</nav>' + "`n" + '    <div class="menu-toggle">' + "`n" + '      <span></span><span></span><span></span>' + "`n" + '    </div>'
    $newContent = $content -replace '</nav>', $replacement
    Set-Content -Path $f.FullName -Value $newContent -NoNewline
}
