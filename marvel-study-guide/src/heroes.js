/* Original stylised comic-bust illustrations (inline SVG, drawn for this guide). */
const HERO_DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<pattern id="hd" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.25" fill="#141414" fill-opacity=".55"/></pattern>
<pattern id="hdw" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="#fff" fill-opacity=".6"/></pattern>
<radialGradient id="arc"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#8ff3ff"/><stop offset="1" stop-color="#18b8e0"/></radialGradient>
</defs></svg>`;

const SH = 'M8 140C10 108 30 100 60 98C90 100 110 108 112 140Z';
const NECK = (c) => `<path d="M50 80h20v22H50z" fill="${c}"/>`;
const SHADE = (d) => `<path d="${d}" fill="url(#hd)" stroke="none"/>`;

const HEROES = {
  X: { name: 'البروفيسور إكس', en: 'Professor X', role: 'المفاهيم النظرية والتعريفات', c1: '#4b1d6e', c2: '#6c3a99', svg: `
<g fill="none" stroke="#9b6bff" stroke-width="3"><path d="M20 44A42 42 0 0 1 40 16"/><path d="M10 40A54 54 0 0 1 34 6"/><path d="M100 44A42 42 0 0 0 80 16"/><path d="M110 40A54 54 0 0 0 86 6"/></g>
<path d="${SH}" fill="#2f2350"/>
<path d="M46 99L60 126L74 99Z" fill="#fff"/>
<path d="M57 104h6l2 24-5 6-5-6z" fill="#ffc61a"/>
<path d="M46 99L60 126L42 140L28 110Z" fill="#221838"/><path d="M74 99L60 126L78 140L92 110Z" fill="#221838"/>
${NECK('#e3b089')}
<ellipse cx="34" cy="58" rx="5" ry="8" fill="#e9b98f"/><ellipse cx="86" cy="58" rx="5" ry="8" fill="#e9b98f"/>
<ellipse cx="60" cy="54" rx="26" ry="32" fill="#f3cda9"/>
${SHADE('M72 26C90 36 90 70 74 84C82 66 82 40 72 26Z')}
<path d="M44 33C48 27 56 25 63 26" stroke="#fff" stroke-width="3.5" fill="none"/>
<path d="M43 51l12-3M65 48l12 3" stroke-width="3.6"/>
<path d="M46 57h8M66 57h8" stroke-width="3"/>
<path d="M60 58l-3 10h5" fill="none"/>
<path d="M52 75q8 3 16 0" fill="none"/>` },

  IM: { name: 'آيرون مان', en: 'Iron Man', role: 'البرمجة والأنظمة والتقنية', c1: '#c8102e', c2: '#e43b52', svg: `
<path d="${SH}" fill="#c8102e"/>
<path d="M14 140C16 118 24 108 36 104L42 140Z" fill="#ffc61a"/><path d="M106 140C104 118 96 108 84 104L78 140Z" fill="#ffc61a"/>
<path d="M36 112q24-9 48 0" fill="none"/>
<circle cx="60" cy="124" r="10" fill="url(#arc)"/><circle cx="60" cy="124" r="5" fill="#e9fdff" stroke-width="2"/>
${NECK('#8c0b20')}
<path d="M33 54C33 24 87 24 87 54L85 78C79 92 41 92 35 78Z" fill="#c8102e"/>
<path d="M42 45C50 41 70 41 78 45L78 70C74 83 46 83 42 70Z" fill="#ffc61a"/>
<path d="M45 53l11 3-1 4-10-1z" fill="#e8fdff"/><path d="M75 53l-11 3 1 4 10-1z" fill="#e8fdff"/>
<path d="M52 72h16M60 43v8" stroke-width="2.5"/>
${SHADE('M79 31C90 42 90 66 83 82L78 70V45Z')}
<path d="M42 33C48 27 56 25 63 25" stroke="#fff" stroke-width="3.5" fill="none"/>` },

  BB: { name: 'بروس بانر', en: 'Bruce Banner', role: 'الحسابات والتحليل', c1: '#3f9b3f', c2: '#6cc36c', svg: `
<path d="${SH}" fill="#f4f4f4"/>
<path d="M44 100L60 140L76 100Z" fill="#6b2fa0"/>
<path d="M44 100L56 140H40L30 108ZM76 100L64 140H80L90 108Z" fill="#e0e0e0"/>
${NECK('#d9b08a')}
<ellipse cx="60" cy="56" rx="24" ry="30" fill="#efc7a3"/>
<path d="M74 32C88 44 86 72 70 84C80 66 80 46 74 32Z" fill="#6cc36c" stroke="none" opacity=".75"/>
<path d="M35 52C29 22 52 16 62 21C75 15 93 28 85 52C82 40 76 34 70 37C66 30 56 32 52 37C46 32 40 40 35 52Z" fill="#3b2a20"/>
<circle cx="50" cy="58" r="7.5" fill="#dff3ff"/><circle cx="70" cy="58" r="7.5" fill="#dff3ff"/><path d="M57.5 58h5M42.5 57l-6-2M77.5 57l6-2"/>
<circle cx="50" cy="59" r="2" fill="#141414" stroke="none"/><circle cx="70" cy="59" r="2" fill="#141414" stroke="none"/>
<path d="M44 48l11-1M65 47l11 1" stroke-width="3"/>
<path d="M53 77q7-3 14 0" fill="none"/>
<path d="M71 72c5 5 2 11-5 13" stroke="#2fae4a" stroke-width="2.2" fill="none"/>` },

  SM: { name: 'سبايدر مان', en: 'Spider-Man', role: 'تبسيط المفاهيم المربكة', c1: '#0a4bd6', c2: '#c8102e', svg: `
<path d="${SH}" fill="#c8102e"/>
<path d="M8 140C10 116 18 106 30 102L36 140ZM112 140C110 116 102 106 90 102L84 140Z" fill="#0a4bd6"/>
<path d="M60 108v26M51 111l18 18M69 111l-18 18M48 120h24" stroke-width="2.3"/><ellipse cx="60" cy="120" rx="3.5" ry="7" fill="#141414"/>
${NECK('#a80d26')}
<ellipse cx="60" cy="56" rx="26" ry="31" fill="#c8102e"/>
<g stroke-width="1.3" fill="none"><path d="M60 25v62M34 56h52M42 34l36 44M78 34L42 78"/><path d="M48 31q12 9 24 0M38 44q22 12 44 0M36 68q24-10 48 0M44 80q16-8 32 0"/></g>
${SHADE('M74 30C90 42 90 70 74 84C82 66 82 44 74 30Z')}
<path d="M39 50C43 39 57 45 57 58C50 63 41 61 39 50Z" fill="#fff" stroke-width="3.6"/><path d="M81 50C77 39 63 45 63 58C70 63 79 61 81 50Z" fill="#fff" stroke-width="3.6"/>` },

  DS: { name: 'دكتور سترينج', en: 'Doctor Strange', role: 'العمليات والعلاقات المعقّدة', c1: '#ff8a1a', c2: '#1b3fa0', svg: `
<circle cx="60" cy="62" r="54" fill="none" stroke="#ff9d1a" stroke-width="2.6" stroke-dasharray="7 4"/>
<path d="${SH}" fill="#1b3fa0"/>
<path d="M14 140C10 108 18 86 32 78L46 104L36 140ZM106 140C110 108 102 86 88 78L74 104L84 140Z" fill="#c8102e"/>
<circle cx="60" cy="116" r="9" fill="#ffc61a"/><ellipse cx="60" cy="116" rx="5" ry="3.5" fill="#2bd96b"/>
${NECK('#dcae86')}
<ellipse cx="60" cy="56" rx="24" ry="30" fill="#efc7a3"/>
<path d="M35 54C29 24 91 24 85 54C81 38 71 33 60 33C49 33 39 38 35 54Z" fill="#2e211b"/>
<path d="M38 52c-1-6 1-11 5-14M82 52c1-6-1-11-5-14" stroke="#e8e8e8" stroke-width="4"/>
${SHADE('M74 32C88 44 86 70 72 84C80 66 80 46 74 32Z')}
<path d="M44 51l12 2M64 53l12-2" stroke-width="3.5"/><path d="M47 58h8M65 58h8" stroke-width="3"/>
<path d="M50 72q10-6 20 0" stroke-width="3.6" fill="none"/>
<path d="M51 75c4 12 14 12 18 0c-5 4-13 4-18 0Z" fill="#2e211b"/>` },

  WV: { name: 'ولفرين', en: 'Wolverine', role: 'الأخطاء الشائعة وتصحيحها', c1: '#ffc61a', c2: '#0a3fa8', svg: `
<path d="${SH}" fill="#ffc61a"/>
<path d="M8 140C10 116 18 106 30 102L40 140ZM112 140C110 116 102 106 90 102L80 140Z" fill="#0a3fa8"/>
<path d="M50 104l10 14 10-14" fill="none" stroke-width="2.5"/>
${NECK('#d9a77e')}
<path d="M38 64C40 90 80 90 82 64Z" fill="#e8b48a"/>
<path d="M39 64l5 18 5-12ZM81 64l-5 18-5-12Z" fill="#2a1a10"/>
<path d="M36 62C33 34 87 34 84 62L80 68H40Z" fill="#ffc61a"/>
<path d="M39 50C31 34 26 22 20 10C34 20 43 30 49 42ZM81 50C89 34 94 22 100 10C86 20 77 30 71 42Z" fill="#141414"/>
<path d="M41 52l15 4-2 7-11-2ZM79 52l-15 4 2 7 11-2Z" fill="#141414"/>
<path d="M46 57l8 2M74 57l-8 2" stroke="#fff" stroke-width="2.2"/>
<path d="M51 77h18" stroke-width="3"/><path d="M54 77v3M60 77v3M66 77v3" stroke-width="1.6"/>
<g fill="#d7dde6"><path d="M92 140l12-40 2 2-8 38Z"/><path d="M100 140l14-36 2 2-10 34Z"/></g>` },

  BW: { name: 'بلاك ويدو', en: 'Black Widow', role: 'المقارنات والتحليل الدقيق', c1: '#141414', c2: '#c8102e', svg: `
<path d="M28 62C22 28 98 28 92 62C95 82 90 94 84 100H36C30 94 25 82 28 62Z" fill="#b3261e"/>
<path d="${SH}" fill="#1b1b1b"/>
<path d="M53 110h14l-7 9 7 9H53l7-9Z" fill="#c8102e" stroke-width="2"/>
<path d="M60 100v8" stroke="#888" stroke-width="2"/>
${NECK('#e6b994')}
<ellipse cx="60" cy="58" rx="22" ry="28" fill="#f3cfae"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M37 52C41 30 71 24 85 46C74 40 62 40 50 46C45 46 41 48 37 52Z" fill="#b3261e"/>
<path d="M46 58q4-3 9 0M65 58q4-3 9 0" stroke-width="2.8" fill="none"/>
<path d="M45 54l9-2M66 52l9 2" stroke-width="2.4"/>
<path d="M53 74q7 4 14 0q-7 2-14 0Z" fill="#c8102e" stroke-width="2"/>` },

  ST: { name: 'ستورم', en: 'Storm', role: 'الشرح البصري', c1: '#2b2b44', c2: '#7d8bb0', svg: `
<path d="M104 4l-9 20h8l-11 22" stroke="#ffc61a" stroke-width="4" fill="none"/>
<path d="M22 72C12 30 50 12 60 16C76 12 108 30 98 72C100 94 92 104 86 108H34C28 102 20 94 22 72Z" fill="#f4f4f4"/>
<path d="${SH}" fill="#1d1d2b"/>
<path d="M30 104L60 122L90 104L86 98L60 112L34 98Z" fill="#c9ced8"/>
${NECK('#7a4c31')}
<ellipse cx="60" cy="58" rx="22" ry="28" fill="#8a5a3c"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M42 40q18-8 36 0" stroke="#c9ced8" stroke-width="3.5" fill="none"/>
<ellipse cx="51" cy="57" rx="5" ry="3" fill="#fff" stroke="#38e1ff" stroke-width="2"/><ellipse cx="69" cy="57" rx="5" ry="3" fill="#fff" stroke="#38e1ff" stroke-width="2"/>
<path d="M54 74q6 3 12 0" stroke-width="2.6" fill="none"/>` },

  CY: { name: 'سايكلوبس', en: 'Cyclops', role: 'التعليمات خطوة بخطوة', c1: '#13306b', c2: '#ffc61a', svg: `
<path d="${SH}" fill="#13306b"/>
<path d="M30 104l22 36M90 104l-22 36" stroke="#ffc61a" stroke-width="8"/>
<circle cx="60" cy="122" r="7" fill="#ff2a2a"/><path d="M56 118l8 8M64 118l-8 8" stroke-width="1.8"/>
${NECK('#d9a77e')}
<path d="M37 62C39 90 81 90 83 62Z" fill="#efc7a3"/>
<path d="M34 60C32 28 88 28 86 60L84 66H36Z" fill="#1b3f8f"/>
${SHADE('M76 34C88 42 88 56 84 66L78 60Z')}
<rect x="32" y="48" width="56" height="13" rx="6" fill="#ff2a2a"/><path d="M38 52h44" stroke="#ffc2c2" stroke-width="2.2"/>
<circle cx="32" cy="54.5" r="4" fill="#ffc61a"/><circle cx="88" cy="54.5" r="4" fill="#ffc61a"/>
<path d="M53 77h14" stroke-width="2.8"/>` },

  BE: { name: 'بيست', en: 'Beast', role: 'الشرح العلمي والتقني', c1: '#2b4fc9', c2: '#5d7fe8', svg: `
<path d="${SH}" fill="#f4f4f4"/>
<path d="M44 100L60 132L76 100Z" fill="#2b4fc9"/>
<path d="M28 60C26 24 94 24 92 60C94 84 80 96 60 96C40 96 26 84 28 60Z" fill="#2b4fc9"/>
<path d="M32 36l-6-14 14 8M88 36l6-14-14 8" fill="#2b4fc9"/>
${SHADE('M78 32C92 44 92 76 76 90C84 72 84 46 78 32Z')}
<path d="M36 48l20 5M84 48l-20 5" stroke-width="4.2"/>
<rect x="42" y="54" width="14" height="9" rx="2" fill="#e6f6ff"/><rect x="64" y="54" width="14" height="9" rx="2" fill="#e6f6ff"/><path d="M56 58h8"/>
<circle cx="49" cy="58.5" r="2" fill="#141414" stroke="none"/><circle cx="71" cy="58.5" r="2" fill="#141414" stroke="none"/>
<path d="M57 66l3 4 3-4" fill="#1b2f80"/>
<path d="M45 76q15 12 30 0Z" fill="#fff"/><path d="M50 77l2 4M70 77l-2 4" stroke-width="1.8"/>` },

  CA: { name: 'كابتن أمريكا', en: 'Captain America', role: 'المراجعة والخلاصات', c1: '#1d4ed8', c2: '#c8102e', svg: `
<path d="${SH}" fill="#1a3a8a"/>
<path d="M60 108l3.4 7.2 7.8.9-5.8 5.4 1.6 7.7-7-4-7 4 1.6-7.7-5.8-5.4 7.8-.9Z" fill="#fff" stroke-width="2.2"/>
${NECK('#d9a77e')}
<path d="M38 62C40 90 80 90 82 62Z" fill="#efc7a3"/>
<path d="M34 60C32 26 88 26 86 60L84 70L76 72L74 64H46L44 72L36 70Z" fill="#1d4ed8"/>
<path d="M54 46l6-14 6 14M56 41h8" stroke="#fff" stroke-width="3.5" fill="none"/>
<path d="M36 50L22 42l7 8-9 2 16 6ZM84 50l14-8-7 8 9 2-16 6Z" fill="#fff" stroke-width="2.2"/>
<path d="M44 56l12 1-1 5-10-1ZM76 56l-12 1 1 5 10-1Z" fill="#efc7a3" stroke-width="2"/>
${SHADE('M76 32C88 42 88 56 84 70L78 64Z')}
<path d="M53 80q7 3 14 0" fill="none" stroke-width="2.6"/>` },

  DP: { name: 'ديدبول', en: 'Deadpool', role: 'وسائل حفظ طريفة', c1: '#a50d22', c2: '#141414', svg: `
<path d="M24 98L8 70M96 98l16-28" stroke-width="7"/><path d="M24 98L8 70M96 98l16-28" stroke="#888" stroke-width="3"/>
<path d="${SH}" fill="#a50d22"/>
<path d="M30 104l46 36" stroke="#141414" stroke-width="9"/>
<circle cx="60" cy="126" r="8" fill="#ffc61a"/>
${NECK('#7a0a1a')}
<ellipse cx="60" cy="56" rx="26" ry="31" fill="#c8102e"/>
<path d="M60 25v62" stroke-width="1.6"/>
${SHADE('M74 30C90 42 90 70 74 84C82 66 82 44 74 30Z')}
<path d="M33 48C37 37 55 41 57 58C48 67 35 62 33 48ZM87 48C83 37 65 41 63 58C72 67 85 62 87 48Z" fill="#141414"/>
<path d="M42 52c5-2 9 2 9 6-4 0-8-2-9-6ZM78 52c-5-2-9 2-9 6 4 0 8-2 9-6Z" fill="#fff" stroke-width="1.8"/>` },

  SW: { name: 'سكارليت ويتش', en: 'Scarlet Witch', role: 'تصوّر المفاهيم المعقّدة', c1: '#b0124a', c2: '#ff3b7a', svg: `
<path d="M14 92c-10-10 4-20-4-30M106 92c10-10-4-20 4-30M18 70c-8-4-4-12 2-14" stroke="#ff3b7a" stroke-width="3" fill="none"/>
<path d="M26 64C20 26 100 26 94 64C98 96 92 110 86 118H34C28 110 22 96 26 64Z" fill="#8e2a1c"/>
<path d="${SH}" fill="#9b0f2e"/>
<path d="M34 100L46 140M86 100L74 140" stroke="#6a0a20" stroke-width="5"/>
${NECK('#e6b994')}
<ellipse cx="60" cy="60" rx="22" ry="28" fill="#f3cfae"/>
${SHADE('M72 36C84 46 84 72 70 84C78 68 78 48 72 36Z')}
<path d="M36 48L44 32L52 42L60 18L68 42L76 32L84 48C70 42 50 42 36 48Z" fill="#c8102e"/>
<path d="M46 60q4-3 9 0M65 60q4-3 9 0" stroke-width="2.8" fill="none"/>
<path d="M54 76q6 3 12 0q-6 2-12 0Z" fill="#c8102e" stroke-width="2"/>` }
};

function heroSVG(k, cls) {
  const h = HEROES[k] || HEROES.X;
  return `<svg class="${cls || ''}" viewBox="0 0 120 140" role="img" aria-label="${h.en}"><g stroke="#141414" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${h.svg}</g></svg>`;
}
