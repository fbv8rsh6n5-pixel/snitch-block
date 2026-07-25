// Tüm oyun sanatı tek bir inline SVG sprite'ı olarak. Harici görsel yok:
// dosyayı çift tıklayınca da, Vercel'de de birebir aynı görünür.

const SPRITE = `
<svg id="sprite" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">
<defs>
  <linearGradient id="gGloss" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff" stop-opacity=".55"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </linearGradient>
</defs>

<!-- ===== Taşlar ===== -->

<symbol id="t-red" viewBox="0 0 100 100">
  <radialGradient id="gApple" cx="34%" cy="28%" r="78%">
    <stop offset="0" stop-color="#ff9b9b"/><stop offset="45%" stop-color="#ef2f47"/><stop offset="100%" stop-color="#9d0f26"/>
  </radialGradient>
  <path d="M50 20c3-8 9-11 15-11-1 7-5 11-11 13z" fill="#3faa4a"/>
  <rect x="47" y="14" width="6" height="16" rx="3" fill="#7a4420"/>
  <path d="M50 26c16 0 28 13 28 30s-13 32-28 32S22 73 22 56s12-30 28-30z" fill="url(#gApple)"/>
  <ellipse cx="37" cy="45" rx="10" ry="7" fill="#fff" opacity=".55" transform="rotate(-28 37 45)"/>
</symbol>

<symbol id="t-blue" viewBox="0 0 100 100">
  <linearGradient id="gCan" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#8fd4ff"/><stop offset="45%" stop-color="#2f8fe8"/><stop offset="100%" stop-color="#12558f"/>
  </linearGradient>
  <rect x="24" y="24" width="52" height="58" rx="14" fill="url(#gCan)"/>
  <rect x="42" y="14" width="18" height="14" rx="5" fill="#2b7cc9"/>
  <rect x="32" y="32" width="20" height="26" rx="8" fill="#fff" opacity=".38"/>
  <rect x="30" y="66" width="40" height="7" rx="3.5" fill="#0d4677" opacity=".55"/>
</symbol>

<symbol id="t-green" viewBox="0 0 100 100">
  <linearGradient id="gPot" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#9df3b6"/><stop offset="45%" stop-color="#33bd63"/><stop offset="100%" stop-color="#127038"/>
  </linearGradient>
  <path d="M38 20h24v14c12 6 18 16 18 28 0 14-12 22-30 22S20 76 20 62c0-12 6-22 18-28z" fill="url(#gPot)"/>
  <rect x="34" y="14" width="32" height="10" rx="5" fill="#2aa455"/>
  <ellipse cx="38" cy="50" rx="8" ry="12" fill="#fff" opacity=".4" transform="rotate(-15 38 50)"/>
</symbol>

<symbol id="t-yellow" viewBox="0 0 100 100">
  <linearGradient id="gGem" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffe89a"/><stop offset="45%" stop-color="#ffc02e"/><stop offset="100%" stop-color="#c07a05"/>
  </linearGradient>
  <path d="M50 16l32 23-12 38H30L18 39z" fill="url(#gGem)"/>
  <path d="M50 16l32 23-12 38H50z" fill="#000" opacity=".08"/>
  <path d="M50 28l18 13-7 21H39l-7-21z" fill="#fff" opacity=".28"/>
</symbol>

<symbol id="t-gray" viewBox="0 0 100 100">
  <linearGradient id="gGray" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e7ecf7"/><stop offset="100%" stop-color="#8d97b3"/>
  </linearGradient>
  <circle cx="50" cy="52" r="30" fill="url(#gGray)"/>
  <ellipse cx="40" cy="42" rx="10" ry="7" fill="#fff" opacity=".6"/>
</symbol>

<symbol id="t-white" viewBox="0 0 100 100">
  <linearGradient id="gWhite" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff"/><stop offset="100%" stop-color="#c9d3ea"/>
  </linearGradient>
  <circle cx="50" cy="52" r="30" fill="url(#gWhite)"/>
  <ellipse cx="40" cy="42" rx="10" ry="7" fill="#fff" opacity=".85"/>
</symbol>

<!-- ===== Power-up'lar ===== -->

<symbol id="p-rocket" viewBox="0 0 100 100">
  <linearGradient id="gDrum" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#f4f7ff"/><stop offset="50%" stop-color="#c3ccE3"/><stop offset="100%" stop-color="#7c88ab"/>
  </linearGradient>
  <rect x="16" y="30" width="68" height="42" rx="12" fill="url(#gDrum)"/>
  <rect x="26" y="30" width="48" height="42" fill="#e23b52"/>
  <rect x="26" y="30" width="16" height="42" fill="#fff" opacity=".85"/>
  <rect x="58" y="30" width="16" height="42" fill="#fff" opacity=".85"/>
  <rect x="16" y="30" width="10" height="42" rx="5" fill="#9aa5c4"/>
  <rect x="74" y="30" width="10" height="42" rx="5" fill="#9aa5c4"/>
  <rect x="20" y="34" width="60" height="8" rx="4" fill="#fff" opacity=".45"/>
</symbol>

<symbol id="p-color" viewBox="0 0 100 100">
  <radialGradient id="gDisco" cx="35%" cy="28%" r="80%">
    <stop offset="0" stop-color="#ffffff"/><stop offset="60%" stop-color="#cfd8ee"/><stop offset="100%" stop-color="#6a76a0"/>
  </radialGradient>
  <circle cx="50" cy="50" r="36" fill="url(#gDisco)"/>
  <path d="M50 14a36 36 0 0 0-30 16h60a36 36 0 0 0-30-16z" fill="#ffd451"/>
  <path d="M14 50a36 36 0 0 0 8 22h56a36 36 0 0 0 8-22z" fill="#47a8ff" opacity=".9"/>
  <path d="M22 72a36 36 0 0 0 56 0z" fill="#4fd18b"/>
  <path d="M20 30h60a36 36 0 0 1 4 20H16a36 36 0 0 1 4-20z" fill="#ff5b6e" opacity=".9"/>
  <circle cx="50" cy="50" r="36" fill="none" stroke="#fff" stroke-width="4"/>
  <path d="M50 14v72M14 50h72" stroke="#fff" stroke-width="2.5" opacity=".7"/>
  <ellipse cx="36" cy="32" rx="10" ry="7" fill="#fff" opacity=".75" transform="rotate(-25 36 32)"/>
</symbol>

<!-- Kutudan çıkan Snitch (uçuş efekti) -->
<symbol id="fx-snitch" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="24" fill="#fff36b"/>
  <circle cx="50" cy="50" r="14" fill="#fff"/>
  <path d="M50 4l8 26 26 8-26 8-8 26-8-26-26-8 26-8z" fill="#ffc23d" opacity=".95"/>
</symbol>

<symbol id="p-bomb" viewBox="0 0 100 100">
  <radialGradient id="gBomb" cx="35%" cy="30%" r="80%">
    <stop offset="0" stop-color="#c7a6ff"/><stop offset="45%" stop-color="#7d4fd6"/><stop offset="100%" stop-color="#3c1d7a"/>
  </radialGradient>
  <circle cx="50" cy="56" r="30" fill="url(#gBomb)"/>
  <path d="M22 50h56a30 30 0 0 1-2 12H24a30 30 0 0 1-2-12z" fill="#ffb636"/>
  <path d="M34 50h6v12h-6zm14 0h6v12h-6zm14 0h6v12h-6z" fill="#fff" opacity=".8"/>
  <ellipse cx="38" cy="42" rx="9" ry="6" fill="#fff" opacity=".45" transform="rotate(-25 38 42)"/>
  <path d="M50 26c2-8 10-8 12-16" stroke="#ffd66b" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="63" cy="9" r="6" fill="#fff36b"/>
  <circle cx="63" cy="9" r="3" fill="#fff"/>
</symbol>

<!-- ===== Obstacle'lar ===== -->

<!-- Snitch Block: 4 yuvalı makine -->
<symbol id="o-snitchbox" viewBox="0 0 100 100">
  <linearGradient id="gMach" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#dfe6f7"/><stop offset="55%" stop-color="#9aa7c8"/><stop offset="100%" stop-color="#5b6685"/>
  </linearGradient>
  <rect x="10" y="18" width="80" height="66" rx="12" fill="url(#gMach)"/>
  <rect x="14" y="22" width="72" height="24" rx="9" fill="#8f9cbd"/>
  <circle cx="32" cy="30" r="6" fill="#3d4661"/><circle cx="50" cy="30" r="6" fill="#3d4661"/>
  <circle cx="68" cy="30" r="6" fill="#3d4661"/><circle cx="50" cy="42" r="6" fill="#b8253c"/>
  <rect x="14" y="50" width="72" height="20" rx="6" fill="#e0392f"/>
  <rect x="18" y="53" width="64" height="6" rx="3" fill="#fff" opacity=".28"/>
</symbol>

<!-- Curtain: karton kutu -->
<symbol id="o-crate" viewBox="0 0 100 100">
  <linearGradient id="gCrate" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e8c89a"/><stop offset="100%" stop-color="#b98d55"/>
  </linearGradient>
  <rect x="8" y="8" width="84" height="84" rx="10" fill="url(#gCrate)"/>
  <rect x="8" y="44" width="84" height="8" fill="#a97c46" opacity=".7"/>
  <rect x="46" y="8" width="8" height="84" fill="#a97c46" opacity=".5"/>
  <rect x="12" y="12" width="76" height="10" rx="5" fill="#fff" opacity=".25"/>
</symbol>

<!-- Colored Bulb Box -->
<symbol id="o-bulb" viewBox="0 0 100 100">
  <linearGradient id="gBulbBox" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#6c5a2c"/><stop offset="100%" stop-color="#33280c"/>
  </linearGradient>
  <rect x="8" y="8" width="84" height="84" rx="12" fill="url(#gBulbBox)" stroke="#e0a92e" stroke-width="5"/>
  <circle cx="34" cy="36" r="11" fill="#ffd451"/><circle cx="66" cy="36" r="11" fill="#4fd18b"/>
  <circle cx="34" cy="66" r="11" fill="#47a8ff"/><circle cx="66" cy="66" r="11" fill="#ff5b6e"/>
  <circle cx="30" cy="32" r="4" fill="#fff" opacity=".6"/>
</symbol>

<!-- Camera: gözcü robot -->
<symbol id="o-camera" viewBox="0 0 100 100">
  <linearGradient id="gCam" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#7fc4ff"/><stop offset="100%" stop-color="#1d5f9e"/>
  </linearGradient>
  <rect x="14" y="26" width="72" height="58" rx="16" fill="url(#gCam)"/>
  <rect x="22" y="12" width="56" height="18" rx="9" fill="#f0b429"/>
  <rect x="24" y="42" width="52" height="22" rx="11" fill="#122740"/>
  <circle cx="38" cy="53" r="6" fill="#7ff0ff"/><circle cx="62" cy="53" r="6" fill="#7ff0ff"/>
  <rect x="26" y="32" width="26" height="6" rx="3" fill="#fff" opacity=".4"/>
</symbol>

<!-- Laser -->
<symbol id="o-laser" viewBox="0 0 100 100">
  <linearGradient id="gLaser" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ff8fa2"/><stop offset="45%" stop-color="#c2263e"/><stop offset="100%" stop-color="#5e0b1a"/>
  </linearGradient>
  <rect x="6" y="28" width="88" height="44" rx="14" fill="url(#gLaser)"/>
  <circle cx="50" cy="50" r="14" fill="#2a0710"/>
  <circle cx="50" cy="50" r="8" fill="#ff5f76"/>
  <circle cx="50" cy="50" r="3" fill="#fff"/>
  <rect x="12" y="32" width="30" height="7" rx="3.5" fill="#fff" opacity=".35"/>
</symbol>

<!-- Central Machine -->
<symbol id="o-machine" viewBox="0 0 100 100">
  <rect x="8" y="8" width="84" height="84" rx="14" fill="#2c3550"/>
  <rect x="14" y="14" width="72" height="22" rx="8" fill="#f0b429"/>
  <rect x="18" y="40" width="64" height="34" rx="8" fill="#1a2438"/>
  <circle cx="50" cy="57" r="14" fill="#3a4972"/>
  <circle cx="50" cy="57" r="9" fill="#d02b3e"/>
  <rect x="46" y="44" width="8" height="26" rx="4" fill="#8fa2d6" opacity=".8"/>
  <rect x="37" y="53" width="26" height="8" rx="4" fill="#8fa2d6" opacity=".8"/>
  <rect x="14" y="78" width="72" height="10" rx="5" fill="#e6e9f5"/>
</symbol>

<!-- Armadillo -->
<symbol id="o-armadillo" viewBox="0 0 100 100">
  <linearGradient id="gArma" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#e8bb84"/><stop offset="100%" stop-color="#8a5a2b"/>
  </linearGradient>
  <ellipse cx="50" cy="58" rx="36" ry="30" fill="url(#gArma)"/>
  <path d="M22 52a36 30 0 0 1 56 0z" fill="#6b4420" opacity=".35"/>
  <circle cx="50" cy="40" r="18" fill="#f2c48f"/>
  <ellipse cx="50" cy="46" rx="9" ry="7" fill="#e08fa0"/>
  <circle cx="46" cy="45" r="1.8" fill="#5b3313"/><circle cx="54" cy="45" r="1.8" fill="#5b3313"/>
  <circle cx="42" cy="35" r="3" fill="#3d2410"/><circle cx="58" cy="35" r="3" fill="#3d2410"/>
  <path d="M32 26h36v6H32z" fill="#3f6fd8"/>
</symbol>

<!-- Armadillo çıkışı -->
<symbol id="o-exit" viewBox="0 0 100 100">
  <rect x="12" y="12" width="76" height="76" rx="12" fill="#182742"/>
  <path d="M50 24v34m0 0l-14-14m14 14l14-14" stroke="#ffc23d" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="24" y="68" width="52" height="10" rx="5" fill="#ffc23d"/>
</symbol>

<!-- Buz (hedef ikonu) -->
<symbol id="o-ice" viewBox="0 0 100 100">
  <linearGradient id="gIce" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#e8fbff"/><stop offset="100%" stop-color="#6fb6e6"/>
  </linearGradient>
  <rect x="10" y="10" width="80" height="80" rx="12" fill="url(#gIce)" stroke="#fff" stroke-width="4"/>
  <path d="M22 60l20-20 13 13 11-11 12 12v18a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6z" fill="#2f8fc4" opacity=".45"/>
  <rect x="20" y="20" width="26" height="9" rx="4.5" fill="#fff" opacity=".85"/>
</symbol>

<!-- Maskot -->
<symbol id="mascot" viewBox="0 0 100 100">
  <radialGradient id="gFace" cx="40%" cy="30%" r="80%">
    <stop offset="0" stop-color="#b98cff"/><stop offset="100%" stop-color="#5b2fae"/>
  </radialGradient>
  <circle cx="50" cy="54" r="34" fill="url(#gFace)"/>
  <path d="M16 42c6-22 24-30 34-30s28 8 34 30c-10-8-20-10-34-10s-24 2-34 10z" fill="#2b1259"/>
  <circle cx="38" cy="52" r="8" fill="#fff"/><circle cx="62" cy="52" r="8" fill="#fff"/>
  <circle cx="39" cy="53" r="4" fill="#25113f"/><circle cx="63" cy="53" r="4" fill="#25113f"/>
  <path d="M36 70q14 12 28 0" stroke="#25113f" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M40 70h20l-4 8h-12z" fill="#fff"/>
</symbol>

<!-- Booster ikonları -->
<symbol id="b-hammer" viewBox="0 0 100 100">
  <rect x="44" y="40" width="12" height="46" rx="5" fill="#c98a3c" transform="rotate(-20 50 60)"/>
  <rect x="22" y="20" width="56" height="26" rx="8" fill="#d94a52" transform="rotate(-20 50 33)"/>
  <rect x="30" y="24" width="18" height="8" rx="4" fill="#fff" opacity=".45" transform="rotate(-20 39 28)"/>
</symbol>
<symbol id="b-rocket" viewBox="0 0 100 100">
  <rect x="18" y="42" width="56" height="20" rx="10" fill="#8e6dd6"/>
  <path d="M74 38l18 14-18 14z" fill="#ffc23d"/>
  <rect x="24" y="46" width="22" height="6" rx="3" fill="#fff" opacity=".4"/>
</symbol>
<symbol id="b-cannon" viewBox="0 0 100 100">
  <rect x="16" y="46" width="56" height="30" rx="10" fill="#c33f57"/>
  <rect x="60" y="34" width="30" height="18" rx="8" fill="#7d88ad"/>
  <circle cx="30" cy="80" r="9" fill="#3a4260"/><circle cx="58" cy="80" r="9" fill="#3a4260"/>
</symbol>
<symbol id="b-book" viewBox="0 0 100 100">
  <rect x="18" y="16" width="64" height="68" rx="8" fill="#f3e6c8"/>
  <rect x="18" y="16" width="16" height="68" rx="8" fill="#c9552f"/>
  <circle cx="58" cy="42" r="12" fill="#ffc23d"/>
  <rect x="42" y="60" width="32" height="7" rx="3.5" fill="#9c8c6b"/>
</symbol>
<symbol id="b-gear" viewBox="0 0 100 100">
  <path d="M50 16l7 10 12-3 3 12 10 7-7 10 4 12-12 3-7 10-10-6-11 6-6-10-12-4 3-12-7-10 10-7 3-12 12 3z" fill="#f0f3ff"/>
  <circle cx="50" cy="52" r="14" fill="#6b4fb8"/>
</symbol>
</svg>
`;
