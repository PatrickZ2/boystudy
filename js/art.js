/* 矢量卡通美术：角色立绘、场景背景与题目图标（纯内联 SVG，离线无损） */
(function () {
  function wrap(inner, vb) {
    return '<svg viewBox="' + (vb || '0 0 220 220') + '" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + inner + '</svg>';
  }

  var dino = wrap(
    '<g stroke="#7A3E1D" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M150 148 C188 146 202 122 196 106 C190 94 172 104 156 118 Z" fill="#E86A32"/>' +
    '<path d="M60 96 C48 62 68 34 96 34 C126 34 150 54 154 82 C158 108 150 148 128 168 C108 186 72 182 58 160 C48 144 56 120 60 96 Z" fill="#EE7A3C"/>' +
    '<path d="M74 128 C80 104 96 96 114 102 C132 108 140 134 134 154 C126 174 90 178 76 160 C70 152 71 140 74 128 Z" fill="#FFD9A8" stroke="none"/>' +
    '<path d="M74 66 L62 46 L86 55 Z" fill="#F6C453"/>' +
    '<path d="M96 48 L92 24 L114 38 Z" fill="#F6C453"/>' +
    '<path d="M122 54 L132 32 L144 54 Z" fill="#F6C453"/>' +
    '<path d="M148 76 L166 60 L164 86 Z" fill="#F6C453"/>' +
    '<path d="M54 102 C28 86 20 60 34 48 C50 36 72 58 76 88 Z" fill="#72C75E"/>' +
    '<path d="M46 84 C36 72 36 58 42 52" fill="none" stroke="#4B9B3E" stroke-width="3"/>' +
    '<path d="M144 104 C168 88 192 96 194 114 C196 130 172 138 150 128 Z" fill="#72C75E"/>' +
    '<path d="M158 112 C172 106 184 108 188 114" fill="none" stroke="#4B9B3E" stroke-width="3"/>' +
    '<ellipse cx="106" cy="88" rx="28" ry="24" fill="#F58A4E"/>' +
    '<circle cx="88" cy="82" r="10" fill="#FFFFFF"/><circle cx="122" cy="82" r="10" fill="#FFFFFF"/>' +
    '<circle cx="90" cy="84" r="5" fill="#3C2216" stroke="none"/><circle cx="120" cy="84" r="5" fill="#3C2216" stroke="none"/>' +
    '<circle cx="92" cy="81" r="1.8" fill="#FFFFFF" stroke="none"/><circle cx="122" cy="81" r="1.8" fill="#FFFFFF" stroke="none"/>' +
    '<path d="M96 100 Q105 110 115 100" fill="none" stroke="#7A3E1D" stroke-width="3.4"/>' +
    '<circle cx="76" cy="97" r="5" fill="#F6A88A" stroke="none"/><circle cx="134" cy="97" r="5" fill="#F6A88A" stroke="none"/>' +
    '<path d="M62 132 C48 136 44 148 54 154" fill="none" stroke="#E86A32" stroke-width="12"/>' +
    '<path d="M62 132 C48 136 44 148 54 154" fill="none" stroke="#7A3E1D" stroke-width="3.4"/>' +
    '<ellipse cx="82" cy="182" rx="18" ry="11" fill="#E86A32"/>' +
    '<ellipse cx="128" cy="180" rx="18" ry="11" fill="#E86A32"/>' +
    '<path d="M72 182 L92 182 M118 180 L138 180" stroke="#FFD9A8" stroke-width="3"/>'
  );

  var rabbit = wrap(
    '<g stroke="#3A5A78" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M74 76 C58 32 66 14 82 16 C98 18 102 48 98 74 Z" fill="#FFFFFF"/>' +
    '<path d="M126 76 C142 32 150 14 134 16 C118 18 114 48 118 74 Z" fill="#FFFFFF"/>' +
    '<path d="M68 30 C60 40 62 58 72 70 L86 64 C86 48 82 34 74 26 Z" fill="#72C75E" stroke="#4B9B3E" stroke-width="2.6"/>' +
    '<path d="M140 30 C148 40 146 58 136 70 L122 64 C122 48 126 34 134 26 Z" fill="#72C75E" stroke="#4B9B3E" stroke-width="2.6"/>' +
    '<ellipse cx="106" cy="120" rx="55" ry="56" fill="#FFFFFF"/>' +
    '<circle cx="46" cy="156" r="16" fill="#6C8AA6"/><circle cx="46" cy="156" r="7" fill="#DCEAF5"/>' +
    '<circle cx="166" cy="156" r="16" fill="#6C8AA6"/><circle cx="166" cy="156" r="7" fill="#DCEAF5"/>' +
    '<rect x="70" y="92" width="72" height="52" rx="22" fill="#D8F3FB"/>' +
    '<circle cx="91" cy="114" r="6" fill="#254765" stroke="none"/><circle cx="121" cy="114" r="6" fill="#254765" stroke="none"/>' +
    '<circle cx="93" cy="112" r="2" fill="#FFFFFF" stroke="none"/><circle cx="123" cy="112" r="2" fill="#FFFFFF" stroke="none"/>' +
    '<path d="M96 128 Q106 136 116 128" fill="none" stroke="#254765" stroke-width="3"/>' +
    '<path d="M106 158 C96 148 96 140 106 136 C116 140 116 148 106 158 Z" fill="#72C75E" stroke="#4B9B3E" stroke-width="2.4"/>' +
    '<path d="M74 172 Q106 182 138 172" fill="none" stroke="#B7D3E6" stroke-width="4"/>'
  );

  var cat = wrap(
    '<g stroke="#3A5A78" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' +
    '<path d="M66 78 L62 38 L96 62 Z" fill="#FFFFFF"/>' +
    '<path d="M146 78 L150 38 L116 62 Z" fill="#FFFFFF"/>' +
    '<path d="M70 62 L70 48 L84 60 Z" fill="#F6C453" stroke="none"/>' +
    '<path d="M142 62 L142 48 L128 60 Z" fill="#F6C453" stroke="none"/>' +
    '<path d="M156 162 C186 158 192 132 180 126" fill="none" stroke="#6C8AA6" stroke-width="9"/>' +
    '<circle cx="180" cy="124" r="10" fill="#72C75E" stroke="#4B9B3E" stroke-width="2.6"/>' +
    '<ellipse cx="106" cy="122" rx="54" ry="52" fill="#FFFFFF"/>' +
    '<circle cx="46" cy="160" r="15" fill="#6C8AA6"/><circle cx="46" cy="160" r="6" fill="#DCEAF5"/>' +
    '<circle cx="166" cy="160" r="15" fill="#6C8AA6"/><circle cx="166" cy="160" r="6" fill="#DCEAF5"/>' +
    '<rect x="72" y="96" width="68" height="48" rx="20" fill="#D8F3FB"/>' +
    '<circle cx="92" cy="116" r="6" fill="#254765" stroke="none"/><circle cx="120" cy="116" r="6" fill="#254765" stroke="none"/>' +
    '<path d="M98 130 Q106 137 114 130" fill="none" stroke="#254765" stroke-width="3"/>' +
    '<rect x="88" y="158" width="36" height="18" rx="8" fill="#FFE9A8" stroke="#C2740A" stroke-width="2.6"/>' +
    '<rect x="92" y="162" width="20" height="10" rx="4" fill="#72C75E" stroke="none"/>'
  );

  var battleBg = wrap(
    '<defs>' +
    '<linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8AD7F5"/><stop offset="1" stop-color="#E4F7FF"/></linearGradient>' +
    '<linearGradient id="bfall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#B8E8FA"/></linearGradient>' +
    '</defs>' +
    '<rect x="0" y="0" width="1280" height="500" fill="url(#bsky)"/>' +
    '<path d="M0 250 Q160 170 320 230 T680 210 T1020 235 T1280 200 L1280 500 L0 500 Z" fill="#A5DC7A"/>' +
    '<path d="M0 300 Q220 245 440 285 T900 265 T1280 290 L1280 500 L0 500 Z" fill="#86CF56"/>' +
    '<path d="M0 380 Q260 340 560 370 T1280 350 L1280 500 L0 500 Z" fill="#72BC42"/>' +
    '<g fill="#FFFFFF" opacity="0.92"><ellipse cx="180" cy="82" rx="62" ry="26"/><ellipse cx="230" cy="74" rx="44" ry="24"/>' +
    '<ellipse cx="640" cy="64" rx="70" ry="24"/><ellipse cx="700" cy="58" rx="46" ry="22"/>' +
    '<ellipse cx="1100" cy="96" rx="66" ry="26"/><ellipse cx="1150" cy="88" rx="44" ry="22"/></g>' +
    '<path d="M40 180 L150 180 L150 330 L40 330 Z" fill="#7EC6AE" opacity="0.55"/>' +
    '<path d="M60 178 L128 178 L122 330 L66 330 Z" fill="url(#bfall)"/>' +
    '<path d="M76 178 L74 326 M96 178 L95 326 M114 178 L112 326" stroke="#8ED2EE" stroke-width="3" fill="none"/>' +
    '<ellipse cx="94" cy="336" rx="110" ry="22" fill="#9BE0F7"/>' +
    '<g stroke="#8C522C" stroke-width="5" stroke-linejoin="round">' +
    '<rect x="960" y="216" width="176" height="116" rx="10" fill="#E8B074"/>' +
    '<path d="M940 222 L1048 156 L1156 222 Z" fill="#C97442"/>' +
    '<rect x="1022" y="276" width="52" height="56" rx="6" fill="#9A5A32"/>' +
    '<rect x="984" y="246" width="30" height="28" rx="4" fill="#FFF3C4"/>' +
    '</g>' +
    '<g stroke="#7A532E" stroke-width="5">' +
    '<rect x="790" y="326" width="120" height="14" rx="4" fill="#C98E52"/>' +
    '<rect x="796" y="354" width="120" height="14" rx="4" fill="#C98E52"/>' +
    '<rect x="800" y="308" width="10" height="68" fill="#B67A42"/>' +
    '<rect x="890" y="308" width="10" height="68" fill="#B67A42"/>' +
    '</g>' +
    '<g stroke="#6B4A2A" stroke-width="4">' +
    '<rect x="240" y="150" width="24" height="100" rx="6" fill="#A66B3E"/>' +
    '<circle cx="252" cy="132" r="52" fill="#5FB846"/>' +
    '<circle cx="222" cy="152" r="34" fill="#6FC957"/>' +
    '<circle cx="284" cy="150" r="36" fill="#6FC957"/>' +
    '<rect x="1170" y="180" width="22" height="96" rx="6" fill="#A66B3E"/>' +
    '<circle cx="1180" cy="162" r="48" fill="#5FB846"/>' +
    '<circle cx="1152" cy="180" r="32" fill="#6FC957"/>' +
    '</g>' +
    '<g fill="#FFFFFF" stroke="#E88BA8" stroke-width="2">' +
    '<circle cx="380" cy="404" r="7"/><circle cx="430" cy="432" r="6"/><circle cx="620" cy="410" r="7"/>' +
    '<circle cx="710" cy="440" r="6"/><circle cx="1080" cy="420" r="7"/><circle cx="120" cy="420" r="6"/>' +
    '</g>' +
    '<g fill="#F6C453"><circle cx="380" cy="404" r="3"/><circle cx="430" cy="432" r="2.5"/><circle cx="620" cy="410" r="3"/>' +
    '<circle cx="710" cy="440" r="2.5"/><circle cx="1080" cy="420" r="3"/><circle cx="120" cy="420" r="2.5"/></g>',
    '0 0 1280 500'
  );

  var mapBg = wrap(
    '<rect x="0" y="0" width="1280" height="500" fill="#8FD457"/>' +
    '<path d="M0 0 Q240 70 340 0 L1280 0 L1280 90 Q1000 130 820 90 Q520 40 280 120 Q100 160 0 130 Z" fill="#79C448"/>' +
    '<path d="M-20 390 C180 320 280 420 460 350 C620 288 740 400 940 316 C1080 260 1200 300 1300 250 L1300 520 L-20 520 Z" fill="#78C548"/>' +
    '<path d="M60 250 C220 210 300 290 470 262 C640 234 720 150 900 180 C1040 202 1140 170 1240 140" fill="none" stroke="#EBD09A" stroke-width="54" stroke-linecap="round"/>' +
    '<path d="M60 250 C220 210 300 290 470 262 C640 234 720 150 900 180 C1040 202 1140 170 1240 140" fill="none" stroke="#F6E4BC" stroke-width="38" stroke-linecap="round"/>' +
    '<g stroke="#6B4A2A" stroke-width="4">' +
    '<circle cx="160" cy="110" r="42" fill="#5EB744"/><circle cx="130" cy="128" r="28" fill="#6FC957"/><circle cx="192" cy="126" r="28" fill="#6FC957"/><rect x="152" y="146" width="16" height="34" fill="#A66B3E"/>' +
    '<circle cx="520" cy="96" r="46" fill="#5EB744"/><circle cx="486" cy="116" r="30" fill="#6FC957"/><circle cx="556" cy="114" r="30" fill="#6FC957"/><rect x="512" y="136" width="16" height="36" fill="#A66B3E"/>' +
    '<circle cx="960" cy="80" r="40" fill="#5EB744"/><circle cx="930" cy="98" r="26" fill="#6FC957"/><circle cx="990" cy="96" r="26" fill="#6FC957"/><rect x="952" y="114" width="16" height="32" fill="#A66B3E"/>' +
    '<circle cx="1130" cy="390" r="48" fill="#5EB744"/><circle cx="1094" cy="410" r="32" fill="#6FC957"/><circle cx="1166" cy="408" r="32" fill="#6FC957"/><rect x="1122" y="432" width="16" height="38" fill="#A66B3E"/>' +
    '<circle cx="250" cy="430" r="38" fill="#5EB744"/><circle cx="222" cy="446" r="26" fill="#6FC957"/><circle cx="280" cy="446" r="26" fill="#6FC957"/><rect x="242" y="462" width="16" height="28" fill="#A66B3E"/>' +
    '</g>' +
    '<ellipse cx="1070" cy="230" rx="54" ry="28" fill="#9BE0F7" stroke="#5EB9DA" stroke-width="4"/>' +
    '<path d="M1040 228 Q1070 212 1100 228" fill="none" stroke="#FFFFFF" stroke-width="4"/>' +
    '<g stroke="#8C522C" stroke-width="4" stroke-linejoin="round">' +
    '<rect x="700" y="320" width="120" height="78" rx="8" fill="#E8B074"/>' +
    '<path d="M686 326 L760 272 L834 326 Z" fill="#C97442"/>' +
    '<rect x="746" y="358" width="30" height="40" rx="4" fill="#9A5A32"/>' +
    '</g>' +
    '<g fill="#FFFFFF" stroke="#E88BA8" stroke-width="2">' +
    '<circle cx="90" cy="330" r="7"/><circle cx="140" cy="360" r="6"/><circle cx="410" cy="190" r="7"/>' +
    '<circle cx="450" cy="360" r="6"/><circle cx="840" cy="420" r="7"/><circle cx="900" cy="390" r="6"/>' +
    '<circle cx="1200" cy="280" r="7"/><circle cx="600" cy="440" r="6"/>' +
    '</g>' +
    '<g fill="#F6C453"><circle cx="90" cy="330" r="3"/><circle cx="140" cy="360" r="2.5"/><circle cx="410" cy="190" r="3"/>' +
    '<circle cx="450" cy="360" r="2.5"/><circle cx="840" cy="420" r="3"/><circle cx="900" cy="390" r="2.5"/>' +
    '<circle cx="1200" cy="280" r="3"/><circle cx="600" cy="440" r="2.5"/></g>',
    '0 0 1280 500'
  );

  var ICONS = {
    card: '<rect x="8" y="10" width="48" height="44" rx="10" fill="#FFF7E8" stroke="#E5C79A" stroke-width="3"/><path d="M18 26 H46 M18 38 H38" stroke="#C79A5B" stroke-width="3.5" stroke-linecap="round"/>',
    fence: '<g stroke="#8C522C" stroke-width="3.5" stroke-linejoin="round"><rect x="12" y="16" width="9" height="38" rx="3" fill="#D99A5B"/><rect x="28" y="16" width="9" height="38" rx="3" fill="#D99A5B"/><rect x="44" y="16" width="9" height="38" rx="3" fill="#D99A5B"/><rect x="8" y="24" width="49" height="8" rx="3" fill="#E8B074"/><rect x="8" y="40" width="49" height="8" rx="3" fill="#E8B074"/></g>',
    door: '<g stroke="#8C522C" stroke-width="3.5" stroke-linejoin="round"><rect x="16" y="10" width="32" height="46" rx="5" fill="#E8B074"/><path d="M24 10 V56 M40 10 V56" stroke="#C98E52" stroke-width="2"/><circle cx="41" cy="35" r="3" fill="#F6C453" stroke="#8C522C" stroke-width="1.5"/></g>',
    rail: '<g stroke="#5A6B7A" stroke-width="3.5" stroke-linejoin="round"><path d="M14 14 L20 54 M44 14 L50 54" stroke="#7F96A8" stroke-width="5"/><rect x="10" y="22" width="44" height="7" rx="2" fill="#B57A48"/><rect x="12" y="38" width="44" height="7" rx="2" fill="#B57A48"/></g>',
    twobox: '<g stroke="#8C522C" stroke-width="3"><rect x="7" y="24" width="26" height="26" rx="4" fill="#E85B5B"/><path d="M7 32 H33" stroke="#F6C453" stroke-width="3"/><rect x="31" y="24" width="26" height="26" rx="4" fill="#4E9BE8"/><path d="M31 32 H57" stroke="#F6C453" stroke-width="3"/></g>',
    redbox: '<g stroke="#8C522C" stroke-width="3"><rect x="12" y="16" width="40" height="36" rx="5" fill="#E85B5B"/><path d="M12 26 H52 M32 16 V52" stroke="#F6C453" stroke-width="3.5"/></g>',
    bluebox: '<g stroke="#8C522C" stroke-width="3"><rect x="12" y="16" width="40" height="36" rx="5" fill="#4E9BE8"/><path d="M12 26 H52 M32 16 V52" stroke="#F6C453" stroke-width="3.5"/></g>',
    chest: '<g stroke="#8C522C" stroke-width="3" stroke-linejoin="round"><path d="M10 30 C10 18 20 14 32 14 C44 14 54 18 54 30 Z" fill="#D99A5B"/><rect x="10" y="30" width="44" height="22" rx="4" fill="#B9743C"/><rect x="28" y="26" width="8" height="14" rx="2" fill="#F6C453"/><path d="M10 38 H54" stroke="#8C522C" stroke-width="2.5"/></g>',
    star: '<path d="M32 8 L39 24 L56 26 L43 38 L47 55 L32 46 L17 55 L21 38 L8 26 L25 24 Z" fill="#F6C453" stroke="#C2740A" stroke-width="3" stroke-linejoin="round"/>',
    sun: '<g stroke="#E59A1E" stroke-width="3"><circle cx="32" cy="32" r="15" fill="#F6C453"/><path d="M32 6 V12 M32 52 V58 M6 32 H12 M52 32 H58 M14 14 L18 18 M46 46 L50 50 M50 14 L46 18 M18 46 L14 50" stroke-linecap="round"/></g>',
    cloud: '<path d="M16 44 C8 44 6 32 15 29 C17 18 30 14 38 21 C46 17 56 24 54 34 C60 36 58 46 48 46 L18 46 Z" fill="#FFFFFF" stroke="#7FBED8" stroke-width="3" stroke-linejoin="round"/>',
    leaf: '<g stroke="#4B9B3E" stroke-width="3"><path d="M12 50 C12 24 30 12 52 12 C52 36 38 52 12 50 Z" fill="#72C75E"/><path d="M14 48 Q32 32 48 16" fill="none" stroke="#4B9B3E" stroke-width="2.6"/></g>',
    tree: '<g stroke="#6B4A2A" stroke-width="3"><rect x="27" y="38" width="10" height="20" rx="3" fill="#A66B3E"/><circle cx="32" cy="27" r="19" fill="#5FB846"/><circle cx="22" cy="32" r="12" fill="#6FC957"/><circle cx="42" cy="32" r="12" fill="#6FC957"/></g>',
    flower: '<g stroke="#C2577C" stroke-width="2.5"><circle cx="32" cy="18" r="9" fill="#F79BB8"/><circle cx="46" cy="30" r="9" fill="#F79BB8"/><circle cx="41" cy="46" r="9" fill="#F79BB8"/><circle cx="23" cy="46" r="9" fill="#F79BB8"/><circle cx="18" cy="30" r="9" fill="#F79BB8"/><circle cx="32" cy="32" r="9" fill="#F6C453" stroke="#C2740A"/></g>',
    water: '<path d="M32 8 C22 22 14 32 14 41 C14 50 22 56 32 56 C42 56 50 50 50 41 C50 32 42 22 32 8 Z" fill="#71C8F0" stroke="#2D8AC0" stroke-width="3"/><path d="M24 42 Q28 36 32 42 T40 42" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>',
    wind: '<g fill="none" stroke="#47A9C9" stroke-width="4" stroke-linecap="round"><path d="M8 24 H38 C46 24 48 16 42 14 C38 13 35 15 35 18"/><path d="M8 36 H48 C55 36 56 46 49 47 C45 48 42 45 43 42"/><path d="M12 48 H30"/></g>',
    grape: '<g stroke="#6E3E9E" stroke-width="2.5"><path d="M32 12 Q38 8 42 12" fill="none" stroke="#4B9B3E" stroke-width="3"/><circle cx="32" cy="22" r="7" fill="#A46BE0"/><circle cx="23" cy="30" r="7" fill="#A46BE0"/><circle cx="41" cy="30" r="7" fill="#A46BE0"/><circle cx="32" cy="36" r="7" fill="#9660D4"/><circle cx="24" cy="44" r="7" fill="#9660D4"/><circle cx="40" cy="44" r="7" fill="#9660D4"/><circle cx="32" cy="51" r="6" fill="#8A54CA"/></g>',
    banana: '<path d="M12 22 C14 42 30 54 50 46 C38 48 24 38 22 18 Z" fill="#F6D455" stroke="#C79A1E" stroke-width="3" stroke-linejoin="round"/><path d="M20 20 L14 14" stroke="#8C522C" stroke-width="4" stroke-linecap="round"/>',
    apple: '<path d="M32 20 C22 14 12 20 12 33 C12 46 22 54 32 52 C42 54 52 46 52 33 C52 20 42 14 32 20 Z" fill="#E85B5B" stroke="#A83232" stroke-width="3"/><path d="M32 20 Q34 12 40 10" fill="none" stroke="#8C522C" stroke-width="3.5" stroke-linecap="round"/><path d="M34 16 C40 10 48 12 48 18 C42 20 36 20 34 16 Z" fill="#72C75E" stroke="#4B9B3E" stroke-width="2"/>',
    battery: '<g stroke="#3A5A78" stroke-width="3" stroke-linejoin="round"><rect x="12" y="20" width="36" height="26" rx="5" fill="#FFFFFF"/><rect x="48" y="28" width="6" height="10" rx="2" fill="#6C8AA6"/><rect x="16" y="24" width="20" height="18" rx="2" fill="#72C75E" stroke="none"/><path d="M29 26 L23 34 H28 L26 40 L34 31 H29 Z" fill="#F6C453" stroke="#C2740A" stroke-width="1.5"/></g>',
    fireball: '<path d="M32 8 C38 18 48 22 48 36 C48 47 41 54 32 54 C23 54 16 47 16 36 C16 28 22 22 26 18 C26 24 29 26 32 26 C32 18 30 13 32 8 Z" fill="#F07A35" stroke="#B84A1E" stroke-width="3"/><path d="M32 30 C36 34 39 38 39 43 C39 48 36 51 32 51 C28 51 25 48 25 43 C25 38 29 34 32 30 Z" fill="#F6C453" stroke="none"/>',
    breath: '<g stroke="#C2740A" stroke-width="3" stroke-linejoin="round"><path d="M8 32 C18 20 30 20 38 28 C46 24 56 28 56 36 C56 46 44 50 36 44 C26 50 14 44 8 32 Z" fill="#F6A24B"/><path d="M22 32 C28 28 36 30 40 34" fill="none" stroke="#FFF3C4" stroke-width="3" stroke-linecap="round"/></g>',
    burn: '<g><path d="M32 8 C38 20 48 26 48 38 C48 49 41 56 32 56 C23 56 16 49 16 38 C16 28 24 22 28 16 C28 24 31 26 32 26 Z" fill="#E85B3B" stroke="#A83220" stroke-width="3"/><path d="M32 34 C36 38 39 42 39 46 C39 50 36 53 32 53 C28 53 25 50 25 46 C25 42 29 38 32 34 Z" fill="#F6C453"/></g>',
    guard: '<g stroke="#3E8E70" stroke-width="3" stroke-linejoin="round"><path d="M32 8 L52 16 V32 C52 44 43 52 32 56 C21 52 12 44 12 32 V16 Z" fill="#B9EBD4"/><path d="M32 18 L42 22 V32 C42 39 38 44 32 47 C26 44 22 39 22 32 V22 Z" fill="#72C75E" stroke="none"/></g>',
    paw: '<g fill="#C97B34" stroke="#8C522C" stroke-width="2"><ellipse cx="32" cy="42" rx="15" ry="12"/><circle cx="15" cy="26" r="6"/><circle cx="26" cy="18" r="6"/><circle cx="39" cy="18" r="6"/><circle cx="50" cy="26" r="6"/></g>',
    bag: '<g stroke="#8C522C" stroke-width="3" stroke-linejoin="round"><path d="M18 24 C18 14 24 10 32 10 C40 10 46 14 46 24" fill="none"/><rect x="10" y="24" width="44" height="32" rx="8" fill="#E8B074"/><path d="M10 36 H54" stroke="#C98E52" stroke-width="2.5"/><circle cx="32" cy="42" r="4" fill="#F6C453"/></g>',
    book: '<g stroke="#3A5A78" stroke-width="3" stroke-linejoin="round"><path d="M10 16 Q22 10 32 16 Q42 10 54 16 V50 Q42 44 32 50 Q22 44 10 50 Z" fill="#FFF7E8"/><path d="M32 16 V50" stroke="#7FBED8" stroke-width="2.5"/></g>',
    gear: '<g stroke="#3A5A78" stroke-width="3"><circle cx="32" cy="32" r="13" fill="#D8F3FB"/><path d="M32 8 V14 M32 50 V56 M8 32 H14 M50 32 H56 M15 15 L20 20 M44 44 L49 49 M49 15 L44 20 M20 44 L15 49" stroke-linecap="round" stroke-width="4"/></g>',
    dino: '<g><circle cx="32" cy="34" r="20" fill="#EE7A3C" stroke="#7A3E1D" stroke-width="2.5"/><path d="M20 20 L16 10 L28 16 Z M34 14 L36 6 L44 14 Z" fill="#F6C453" stroke="#7A3E1D" stroke-width="2"/><circle cx="25" cy="32" r="5" fill="#FFFFFF"/><circle cx="40" cy="32" r="5" fill="#FFFFFF"/><circle cx="26" cy="33" r="2.4" fill="#3C2216"/><circle cx="39" cy="33" r="2.4" fill="#3C2216"/><path d="M27 42 Q32 47 38 42" fill="none" stroke="#7A3E1D" stroke-width="2.5" stroke-linecap="round"/></g>',
    heart: '<path d="M32 55 C8 40 7 23 18 17 C26 13 32 20 32 20 C32 20 38 13 46 17 C57 23 56 40 32 55 Z" fill="#E85B5B" stroke="#A83232" stroke-width="3" stroke-linejoin="round"/>',
    sound: '<g stroke="#3A5A78" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M12 25 H22 L36 13 V51 L22 39 H12 Z" fill="#FFF7E8"/><path d="M42 24 C48 28 48 36 42 40"/><path d="M49 17 C59 26 59 38 49 47"/></g>',
    close: '<path d="M18 18 L46 46 M46 18 L18 46" stroke="#8A7A5F" stroke-width="5" stroke-linecap="round"/>'
  };

  function icon(name) {
    var inner = ICONS[name] || ICONS.card;
    return wrap(inner, '0 0 64 64');
  }

  window.GameArt = {
    dino: dino,
    rabbit: rabbit,
    cat: cat,
    battleBg: battleBg,
    mapBg: mapBg,
    icon: icon
  };
})();
