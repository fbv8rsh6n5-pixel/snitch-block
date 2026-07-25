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

<!-- ===== Taşlar =====
     Hepsinde aynı reçete: zemin gölgesi → koyu kontur + gövde gradyanı →
     üstte spekülar parlama → altta ambiyans gölgesi. Hacim buradan geliyor. -->

<symbol id="t-red" viewBox="0 0 100 100">
  <radialGradient id="gApple" cx="35%" cy="24%" r="74%">
    <stop offset="0" stop-color="#ffb3b3"/><stop offset="34%" stop-color="#f73b52"/>
    <stop offset="80%" stop-color="#c4142f"/><stop offset="100%" stop-color="#8a0a20"/>
  </radialGradient>
  <ellipse cx="50" cy="89" rx="25" ry="5.5" fill="#1b0a38" opacity=".3"/>
  <path d="M52 24c4-10 13-14 22-13-1 10-8 16-18 18z" fill="#3caa4f" stroke="#22124a" stroke-width="3.4" stroke-linejoin="round"/>
  <rect x="46" y="11" width="7.5" height="20" rx="3.7" fill="#7d4a22" stroke="#22124a" stroke-width="3.2"/>
  <path d="M50 28c17.5 0 30 13 30 29.5S67 87 50 87 20 74 20 57.5 32.5 28 50 28z" fill="url(#gApple)" stroke="#22124a" stroke-width="3.6"/>
  <ellipse cx="62" cy="72" rx="13" ry="10" fill="#5d0417" opacity=".32"/>
  <ellipse cx="38" cy="45" rx="11.5" ry="8" fill="#fff" opacity=".62" transform="rotate(-32 38 45)"/>
  <circle cx="30" cy="58" r="3" fill="#fff" opacity=".4"/>
</symbol>

<symbol id="t-blue" viewBox="0 0 100 100">
  <linearGradient id="gCan" x1="18%" y1="8%" x2="86%" y2="96%">
    <stop offset="0" stop-color="#a9e2ff"/><stop offset="35%" stop-color="#3d98ea"/>
    <stop offset="78%" stop-color="#1a63aa"/><stop offset="100%" stop-color="#0d4176"/>
  </linearGradient>
  <ellipse cx="50" cy="89" rx="25" ry="5.5" fill="#1b0a38" opacity=".3"/>
  <rect x="39" y="12" width="22" height="17" rx="7" fill="#2b74bd" stroke="#22124a" stroke-width="3.2"/>
  <rect x="21" y="25" width="58" height="60" rx="17" fill="url(#gCan)" stroke="#22124a" stroke-width="3.6"/>
  <rect x="30" y="34" width="17" height="27" rx="8.5" fill="#fff" opacity=".5"/>
  <rect x="28" y="68" width="44" height="8" rx="4" fill="#0a3a68" opacity=".5"/>
  <rect x="56" y="36" width="7" height="20" rx="3.5" fill="#fff" opacity=".22"/>
</symbol>

<symbol id="t-green" viewBox="0 0 100 100">
  <linearGradient id="gPot" x1="20%" y1="10%" x2="84%" y2="94%">
    <stop offset="0" stop-color="#b6f7c8"/><stop offset="34%" stop-color="#41c96e"/>
    <stop offset="78%" stop-color="#14833f"/><stop offset="100%" stop-color="#0a5527"/>
  </linearGradient>
  <ellipse cx="50" cy="89" rx="25" ry="5.5" fill="#1b0a38" opacity=".3"/>
  <rect x="40" y="10" width="20" height="12" rx="5" fill="#8a5a2c" stroke="#22124a" stroke-width="3.2"/>
  <path d="M42 21h16v11c13 6 20 17 20 29 0 15-13 25-28 25S22 76 22 61c0-12 7-23 20-29z" fill="url(#gPot)" stroke="#22124a" stroke-width="3.6" stroke-linejoin="round"/>
  <ellipse cx="37" cy="52" rx="8" ry="13" fill="#fff" opacity=".45" transform="rotate(-16 37 52)"/>
  <ellipse cx="60" cy="72" rx="12" ry="8" fill="#063d1c" opacity=".35"/>
</symbol>

<symbol id="t-yellow" viewBox="0 0 100 100">
  <linearGradient id="gGem" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff2b8"/><stop offset="38%" stop-color="#ffc62e"/>
    <stop offset="82%" stop-color="#d68c05"/><stop offset="100%" stop-color="#9c6202"/>
  </linearGradient>
  <ellipse cx="50" cy="89" rx="25" ry="5.5" fill="#1b0a38" opacity=".3"/>
  <path d="M50 13l33 24-12.5 41h-41L17 37z" fill="url(#gGem)" stroke="#22124a" stroke-width="3.6" stroke-linejoin="round"/>
  <path d="M50 13l33 24-12.5 41H50z" fill="#000" opacity=".1"/>
  <path d="M50 26l19 14-7.5 24h-23L31 40z" fill="#fff" opacity=".3"/>
  <path d="M50 13l-9 15h18z" fill="#fff" opacity=".55"/>
</symbol>

<symbol id="t-gray" viewBox="0 0 100 100">
  <radialGradient id="gGray" cx="36%" cy="26%" r="74%">
    <stop offset="0" stop-color="#ffffff"/><stop offset="45%" stop-color="#c6cee2"/>
    <stop offset="100%" stop-color="#79839f"/>
  </radialGradient>
  <ellipse cx="50" cy="89" rx="24" ry="5" fill="#1b0a38" opacity=".3"/>
  <circle cx="50" cy="54" r="31" fill="url(#gGray)" stroke="#22124a" stroke-width="3.6"/>
  <ellipse cx="39" cy="42" rx="11" ry="8" fill="#fff" opacity=".75" transform="rotate(-30 39 42)"/>
</symbol>

<symbol id="t-white" viewBox="0 0 100 100">
  <radialGradient id="gWhite" cx="36%" cy="26%" r="74%">
    <stop offset="0" stop-color="#ffffff"/><stop offset="60%" stop-color="#eef2ff"/>
    <stop offset="100%" stop-color="#b6c1dd"/>
  </radialGradient>
  <ellipse cx="50" cy="89" rx="24" ry="5" fill="#1b0a38" opacity=".3"/>
  <circle cx="50" cy="54" r="31" fill="url(#gWhite)" stroke="#22124a" stroke-width="3.6"/>
  <ellipse cx="39" cy="42" rx="11" ry="8" fill="#fff" opacity=".9" transform="rotate(-30 39 42)"/>
</symbol>

<!-- ===== Power-up'lar ===== -->

<symbol id="p-rocket" viewBox="0 0 100 100">
  <linearGradient id="gDrumBody" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff"/><stop offset="45%" stop-color="#d3dcf2"/>
    <stop offset="100%" stop-color="#7e8aad"/>
  </linearGradient>
  <ellipse cx="50" cy="86" rx="28" ry="5" fill="#1b0a38" opacity=".3"/>
  <rect x="12" y="28" width="76" height="44" rx="14" fill="url(#gDrumBody)" stroke="#22124a" stroke-width="3.6"/>
  <path d="M30 28h40v44H30z" fill="#e5384f"/>
  <path d="M30 28h11v44H30zm18 0h11v44H48z" fill="#fff" opacity=".9"/>
  <rect x="12" y="28" width="76" height="44" rx="14" fill="none" stroke="#22124a" stroke-width="3.6"/>
  <path d="M20 34h60" stroke="#fff" stroke-width="6" opacity=".45" stroke-linecap="round"/>
  <path d="M64 42l12 8-12 8" fill="none" stroke="#22124a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M36 42L24 50l12 8" fill="none" stroke="#22124a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
</symbol>

<symbol id="p-bomb" viewBox="0 0 100 100">
  <radialGradient id="gBomb" cx="34%" cy="26%" r="76%">
    <stop offset="0" stop-color="#d4b6ff"/><stop offset="38%" stop-color="#8a55e0"/>
    <stop offset="82%" stop-color="#4a219c"/><stop offset="100%" stop-color="#2c1069"/>
  </radialGradient>
  <ellipse cx="50" cy="89" rx="26" ry="5" fill="#1b0a38" opacity=".3"/>
  <path d="M52 28c1-10 9-13 12-21" fill="none" stroke="#ffd66b" stroke-width="5" stroke-linecap="round"/>
  <circle cx="65" cy="8" r="7" fill="#fff36b" stroke="#e8a11d" stroke-width="2.5"/>
  <circle cx="50" cy="56" r="31" fill="url(#gBomb)" stroke="#22124a" stroke-width="3.6"/>
  <path d="M19.5 51h61a31 31 0 0 1-2.2 13h-56.6a31 31 0 0 1-2.2-13z" fill="#ffb636" stroke="#22124a" stroke-width="2.6"/>
  <path d="M33 51h6.5v13H33zm14.5 0H54v13h-6.5zm14.5 0h6.5v13H62z" fill="#fff" opacity=".85"/>
  <ellipse cx="38" cy="42" rx="10" ry="7" fill="#fff" opacity=".5" transform="rotate(-28 38 42)"/>
</symbol>

<symbol id="p-color" viewBox="0 0 100 100">
  <radialGradient id="gBallShade" cx="35%" cy="26%" r="78%">
    <stop offset="0" stop-color="#fff" stop-opacity=".85"/>
    <stop offset="55%" stop-color="#fff" stop-opacity=".08"/>
    <stop offset="100%" stop-color="#1a0b3c" stop-opacity=".5"/>
  </radialGradient>
  <clipPath id="clipBall"><circle cx="50" cy="52" r="32"/></clipPath>
  <ellipse cx="50" cy="89" rx="26" ry="5" fill="#1b0a38" opacity=".3"/>
  <g clip-path="url(#clipBall)">
    <rect x="18" y="20" width="64" height="17" fill="#ffd451"/>
    <rect x="18" y="37" width="64" height="17" fill="#ff5b6e"/>
    <rect x="18" y="54" width="64" height="17" fill="#47a8ff"/>
    <rect x="18" y="71" width="64" height="17" fill="#4fd18b"/>
    <path d="M50 20v68M30 22l40 60M70 22L30 82" stroke="#fff" stroke-width="3" opacity=".55"/>
  </g>
  <circle cx="50" cy="52" r="32" fill="url(#gBallShade)"/>
  <circle cx="50" cy="52" r="32" fill="none" stroke="#22124a" stroke-width="3.6"/>
  <ellipse cx="38" cy="38" rx="10" ry="7" fill="#fff" opacity=".8" transform="rotate(-28 38 38)"/>
</symbol>

<!-- Kutudan çıkan Snitch (uçuş efekti) -->
<symbol id="fx-snitch" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="24" fill="#fff36b"/>
  <circle cx="50" cy="50" r="14" fill="#fff"/>
  <path d="M50 4l8 26 26 8-26 8-8 26-8-26-26-8 26-8z" fill="#ffc23d" opacity=".95"/>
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
