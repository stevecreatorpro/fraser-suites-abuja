$dir = "c:\Users\steve\Documents\claudewebdeals\fraser-suites-abuja"
$files = Get-ChildItem -Path $dir -Filter "*.html"
foreach ($f in $files) {
    if ($f.Name -eq "my-bookings.html") { continue }
    $content = Get-Content -Path $f.FullName -Raw
    $target = '<a href="booking.html" class="nav-book-btn">Book Now</a>'
    $badgeHTML = '<a href="my-bookings.html" class="nav-link" style="position:relative;">My Bookings <span class="booking-badge" style="position:absolute;top:-8px;right:-12px;width:20px;height:20px;border-radius:50%;background:var(--color-gold);color:var(--color-charcoal);font-size:0.65rem;font-weight:700;display:none;align-items:center;justify-content:center;">0</span></a>'
    $replacement = $badgeHTML + "`n      " + $target
    $newContent = $content -replace $target, $replacement
    Set-Content -Path $f.FullName -Value $newContent -NoNewline
}
