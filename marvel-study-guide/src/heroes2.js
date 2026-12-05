/* More original stylised comic busts (drawn for this guide), plus the original villains of each issue. */
const HDW = d => `<path d="${d}" fill="url(#hdw)" stroke="none"/>`;
Object.assign(HEROES, {
  RG: { name: 'روغ', en: 'Rogue', role: 'تمتص الفكرة وتعيدها بأسلوبها', c1: '#1f8a3c', c2: '#ffc61a', svg: `
<path d="M22 70C10 30 40 14 60 16C84 14 112 34 98 72C104 90 96 102 88 106H32C24 102 16 88 22 70Z" fill="#7a3b1c"/>
<path d="${SH}" fill="#1f8a3c"/>
<path d="M8 140C10 112 22 104 40 100L46 140ZM112 140C110 112 98 104 80 100L74 140Z" fill="#8a5a2b"/>
<path d="M40 100l8 14-10 2ZM80 100l-8 14 10 2Z" fill="#d6a86a"/>
<path d="M50 100h20l-10 18z" fill="#ffc61a"/>
${NECK('#e6b994')}
<ellipse cx="60" cy="58" rx="22" ry="28" fill="#f3cfae"/>
${SHADE('M72 34C84 44 84 70 70 84C78 68 78 48 72 34Z')}
<path d="M36 56C34 30 56 22 70 26C84 30 88 44 84 56C80 44 72 38 62 40C52 40 42 46 36 56Z" fill="#7a3b1c"/>
<path d="M46 29C39 38 37 49 37 62C41 51 46 45 52 41C50 36 48 32 46 29Z" fill="#fff"/>
<path d="M74 29C81 38 83 49 83 62C79 51 74 45 68 41C70 36 72 32 74 29Z" fill="#fff"/>
<path d="M46 60q4-3 9 0M65 60q4-3 9 0" stroke-width="2.8" fill="none"/>
<path d="M45 55l9-2M66 53l9 2" stroke-width="2.2"/>
<path d="M53 76q7 4 14 0q-7 2-14 0Z" fill="#7d1d4b" stroke-width="2"/>` },

  GM: { name: 'غامبيت', en: 'Gambit', role: 'يشحن الأوراق… والمتغيرات', c1: '#c2186b', c2: '#7b4a26', svg: `
<path d="M26 66C20 34 100 34 94 66L96 96H24Z" fill="#6b3a1e"/>
<path d="${SH}" fill="#c2186b"/>
<path d="M8 140C10 110 20 102 36 98L44 140ZM112 140C110 110 100 102 84 98L76 140Z" fill="#7b4a26"/>
<path d="M36 98L27 74L47 95ZM84 98L93 74L73 95Z" fill="#7b4a26"/>
${NECK('#d9a37f')}
<path d="M32 56C32 22 88 22 88 56L86 84C80 96 40 96 34 84Z" fill="#c2186b"/>
<ellipse cx="60" cy="61" rx="18" ry="24" fill="#f0c9a4"/>
${SHADE('M80 34C90 46 90 70 82 84L80 60Z')}
<path d="M42 46C50 36 70 36 78 46C70 43 64 47 60 47C56 47 50 43 42 46Z" fill="#6b3a1e"/>
<ellipse cx="52" cy="59" rx="5.5" ry="3.6" fill="#141414" stroke-width="1.5"/><circle cx="52" cy="59" r="1.9" fill="#ff2a2a" stroke="none"/>
<ellipse cx="68" cy="59" rx="5.5" ry="3.6" fill="#141414" stroke-width="1.5"/><circle cx="68" cy="59" r="1.9" fill="#ff2a2a" stroke="none"/>
<path d="M54 75q7 3 12-2" fill="none" stroke-width="2.5"/>
<circle cx="94" cy="118" r="18" fill="#ff4fb0" fill-opacity=".35" stroke="none"/>
<g transform="rotate(-14 94 118)"><rect x="84" y="104" width="20" height="28" rx="2" fill="#fff"/><path d="M94 111l5 7-5 7-5-7z" fill="#c8102e" stroke-width="1.5"/></g>` },

  BC: { name: 'بلاك كات', en: 'Black Cat', role: 'تعرف كل ثغرة… لأنها استخدمتها', c1: '#141414', c2: '#e6e6e6', svg: `
<path d="M24 64C14 26 106 26 96 64C104 94 100 116 92 128L28 128C20 116 16 94 24 64Z" fill="#f4f4f4"/>
<path d="${SH}" fill="#141414"/>
<path d="M30 101q30 16 60 0l-4 14q-26 12-52 0Z" fill="#fff"/>
${HDW('M80 112C96 118 104 126 108 140H86Z')}
${NECK('#ecc3a0')}
<ellipse cx="60" cy="58" rx="21" ry="27" fill="#f6d4b4"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M38 52C38 30 60 24 78 32C86 38 86 48 84 56C76 42 62 38 52 42C46 44 40 48 38 52Z" fill="#f4f4f4"/>
<path d="M37 54C45 48 56 50 60 56C64 50 75 48 83 54L81 65C72 69 64 65 60 61C56 65 48 69 39 65Z" fill="#141414"/>
<path d="M45 59l8 1M67 60l8-1" stroke="#fff" stroke-width="2.4"/>
<path d="M53 75q7 4 14 0q-7 2-14 0Z" fill="#b3123e" stroke-width="2"/>` },

  WS: { name: 'وينتر سولجر', en: 'Winter Soldier', role: 'التنفيذ الدقيق خطوة بخطوة', c1: '#23262e', c2: '#b8c2cc', svg: `
<path d="M28 66C22 30 98 30 92 66L94 96H26Z" fill="#3a2a1e"/>
<path d="${SH}" fill="#23262e"/>
<path d="M30 108L56 136M44 103L66 128" stroke="#4a4f5a" stroke-width="5"/>
<path d="M84 100C98 104 110 116 112 140H82Z" fill="#b8c2cc"/>
<path d="M88 109l20 6M86 121l24 4M84 133l26 2" stroke-width="1.8"/>
<path d="M97 109l2.5 5 5.5.5-4 3.5 1.2 5.4-5-2.8-5 2.8 1.2-5.4-4-3.5 5.5-.5z" fill="#c8102e" stroke-width="1.5"/>
${NECK('#d9b08f')}
<ellipse cx="60" cy="58" rx="22" ry="28" fill="#eac3a0"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M36 60C33 30 56 25 70 28C86 32 89 48 84 64C82 47 76 40 66 40C58 42 46 48 36 60Z" fill="#3a2a1e"/>
<path d="M36 58L33 92L42 76ZM84 62L87 94L78 78Z" fill="#3a2a1e"/>
<path d="M40 52h40l-2 12H42Z" fill="#141414" fill-opacity=".5" stroke="none"/>
<path d="M46 58h9M65 58h9" stroke-width="3"/>
<path d="M40 68C48 66 72 66 80 68L78 82C70 90 50 90 42 82Z" fill="#1b1d22"/>
<path d="M48 76h24M48 81h24" stroke="#666" stroke-width="1.5"/>` },

  YB: { name: 'وايت ويدو', en: 'White Widow', role: 'تكشف الخطأ قبل أن يقع', c1: '#e9eef5', c2: '#c8102e', svg: `
<path d="M30 62C24 30 96 30 90 62C92 80 88 92 82 98H38C32 92 28 80 30 62Z" fill="#e9c46a"/>
<path d="${SH}" fill="#f2f4f7"/>
<path d="M40 102L50 140M80 102L70 140" stroke="#9aa3b2" stroke-width="2"/>
<path d="M53 111h14l-7 9 7 9H53l7-9Z" fill="#c8102e" stroke-width="2"/>
${NECK('#ecc3a0')}
<ellipse cx="60" cy="58" rx="21" ry="27" fill="#f6d4b4"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M37 52C40 28 74 24 86 46C78 38 64 36 54 42C46 44 40 48 37 52Z" fill="#e9c46a"/>
<path d="M46 58q4-3 9 0M65 58q4-3 9 0" stroke-width="2.8" fill="none"/>
<path d="M45 53l9-1M66 52l9 1" stroke-width="2.4"/>
<path d="M54 75h12" stroke-width="2.6"/>` },

  JG: { name: 'جين غراي', en: 'Jean Grey', role: 'ترى البنية كاملة في ذهنها', c1: '#c8102e', c2: '#ffc61a', svg: `
<path d="M14 112C8 72 24 42 30 32C32 48 38 52 40 42C46 26 56 16 60 8C64 16 74 26 80 42C82 52 88 48 90 32C96 42 112 72 106 112Z" fill="#ffb21a" fill-opacity=".5" stroke="none"/>
<path d="M24 68C14 28 106 28 96 68C102 92 98 108 90 116H30C22 108 18 92 24 68Z" fill="#d9381e"/>
<path d="${SH}" fill="#c8102e"/>
<path d="M44 112C52 108 56 116 60 124C64 116 68 108 76 112C70 114 66 120 62 132H58C54 120 50 114 44 112Z" fill="#ffc61a" stroke-width="2"/>
${NECK('#ecc3a0')}
<ellipse cx="60" cy="58" rx="21" ry="27" fill="#f6d4b4"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M36 54C38 28 70 22 86 44C76 36 62 36 52 44C46 46 40 50 36 54Z" fill="#d9381e"/>
<path d="M46 58q4-3 9 0M65 58q4-3 9 0" stroke-width="2.8" fill="none"/>
<path d="M53 75q7 4 14 0q-7 2-14 0Z" fill="#b3123e" stroke-width="2"/>` },

  TH: { name: 'ثور', en: 'Thor', role: 'يضرب الفكرة بالمطرقة حتى تثبت', c1: '#1b2340', c2: '#c8102e', svg: `
<path d="M8 140C10 110 22 100 40 98H80C98 100 110 110 112 140Z" fill="#c8102e"/>
<path d="M30 60C26 34 94 34 90 60L96 104H24Z" fill="#f2c24b"/>
<path d="M24 140C26 116 40 104 60 102C80 104 94 116 96 140Z" fill="#1b2340"/>
<circle cx="47" cy="118" r="6" fill="#cfd6de"/><circle cx="73" cy="118" r="6" fill="#cfd6de"/><circle cx="47" cy="133" r="5" fill="#cfd6de"/><circle cx="73" cy="133" r="5" fill="#cfd6de"/>
${NECK('#e6b994')}
<ellipse cx="60" cy="58" rx="22" ry="28" fill="#f3cfae"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M40 64C42 86 52 94 60 94C68 94 78 86 80 64C74 75 66 79 60 79C54 79 46 75 40 64Z" fill="#e0a93a"/>
<path d="M36 46C36 22 84 22 84 46C76 42 44 42 36 46Z" fill="#cfd6de"/>
<path d="M36 40C26 34 18 24 16 13C24 19 30 22 38 26ZM84 40C94 34 102 24 104 13C96 19 90 22 82 26Z" fill="#eef2f6"/>
<path d="M45 52l10-1M65 51l10 1" stroke-width="3.4"/>
<path d="M47 57h7M66 57h7" stroke-width="2.8"/>
<path d="M54 82q6 3 12 0" fill="none" stroke-width="2.5"/>` },

  BP: { name: 'بلاك بانثر', en: 'Black Panther', role: 'حارس الأنظمة والحماية', c1: '#1c1c1c', c2: '#7b5cff', svg: `
<path d="${SH}" fill="#141414"/>
<path d="M60 112v26M40 118l20 10 20-10" stroke="#7b5cff" stroke-width="1.6" fill="none"/>
${HDW('M80 106C96 114 106 124 110 140H90Z')}
<path d="M36 100q24 18 48 0" fill="none" stroke="#c9cdd6" stroke-width="3"/>
<path d="M42 105l2 6 3-5M52 110l2 6 2-6M64 110l2 6 2-6M73 105l2 6 3-5" fill="#c9cdd6" stroke-width="1.5"/>
${NECK('#1f1f1f')}
<path d="M38 40L35 20L51 31ZM82 40L85 20L69 31Z" fill="#1c1c1c"/>
<path d="M34 56C34 26 86 26 86 56L84 80C78 94 42 94 36 80Z" fill="#1c1c1c"/>
${HDW('M74 30C88 42 88 70 76 84C82 66 82 44 74 30Z')}
<path d="M60 30v14M48 34l4 10M72 34l-4 10" stroke="#c9cdd6" stroke-width="1.8"/>
<path d="M42 54C48 50 54 52 56 58C50 60 44 58 42 54ZM78 54C72 50 66 52 64 58C70 60 76 58 78 54Z" fill="#fff" stroke-width="2.4"/>
<path d="M50 76q10 6 20 0" stroke="#c9cdd6" stroke-width="2" fill="none"/>` },

  NC: { name: 'نايت كراولر', en: 'Nightcrawler', role: 'ينتقل بين العقد في لمح البصر', c1: '#1d2a6e', c2: '#c8102e', svg: `
<path d="M100 140C113 120 113 100 103 88C99 80 107 72 113 70" fill="none" stroke="#1d2a6e" stroke-width="4"/><path d="M113 70l-3-10 9 5z" fill="#1d2a6e"/>
<path d="${SH}" fill="#c8102e"/>
<path d="M40 102L60 140L80 102Z" fill="#141414"/>
${NECK('#3a55b8')}
<path d="M37 56L21 43L38 66ZM83 56L99 43L82 66Z" fill="#3f5fc8"/>
<ellipse cx="60" cy="58" rx="23" ry="28" fill="#4a6ad4"/>
${SHADE('M72 34C86 44 86 70 72 84C80 66 80 46 72 34Z')}
<path d="M36 52C34 24 86 24 84 52C80 40 72 34 60 34C48 36 40 42 36 52Z" fill="#1d1f4a"/>
<ellipse cx="50" cy="58" rx="6" ry="4" fill="#ffe14a" stroke-width="2.4"/><ellipse cx="70" cy="58" rx="6" ry="4" fill="#ffe14a" stroke-width="2.4"/>
<path d="M48 74q12 8 24 0q-12 4-24 0Z" fill="#fff" stroke-width="2"/>` },

  SG: { name: 'سبايدر غوين', en: 'Spider-Gwen', role: 'إيقاع سريع وأمثلة عملية', c1: '#f2f2f2', c2: '#c2186b', svg: `
<path d="M26 66C22 26 98 26 94 66L96 100H24Z" fill="#f2f2f2"/>
<path d="M32 64C30 34 90 34 88 64L86 92H34Z" fill="#1fb5c4"/>
<path d="${SH}" fill="#f2f2f2"/>
<path d="M8 140C10 116 18 106 30 102L36 140ZM112 140C110 116 102 106 90 102L84 140Z" fill="#141414"/>
<path d="M60 110v20M52 112l16 16M68 112l-16 16" stroke-width="2"/><ellipse cx="60" cy="120" rx="3" ry="6" fill="#141414"/>
${NECK('#f2f2f2')}
<ellipse cx="60" cy="60" rx="22" ry="27" fill="#fafafa"/>
<g stroke="#c2186b" stroke-width="1.2" fill="none"><path d="M60 34v52M38 60h44M44 40l32 40M76 40L44 80"/></g>
<path d="M41 54C45 44 57 50 57 60C50 64 43 62 41 54Z" fill="#fff" stroke-width="3.4"/><path d="M79 54C75 44 63 50 63 60C70 64 77 62 79 54Z" fill="#fff" stroke-width="3.4"/>` },

  MM: { name: 'مايلز موراليس', en: 'Miles Morales', role: 'الطريقة الحديثة لفعل الشيء', c1: '#141414', c2: '#e0102e', svg: `
<path d="${SH}" fill="#141414"/>
${HDW('M80 106C96 114 106 124 110 140H90Z')}
<path d="M60 108v26M51 111l18 18M69 111l-18 18M48 120h24" stroke="#e0102e" stroke-width="2.3"/><ellipse cx="60" cy="120" rx="3.5" ry="7" fill="#e0102e" stroke="#e0102e"/>
${NECK('#1a1a1a')}
<ellipse cx="60" cy="56" rx="26" ry="31" fill="#161616"/>
<g stroke="#e0102e" stroke-width="1.3" fill="none"><path d="M60 25v62M34 56h52M42 34l36 44M78 34L42 78"/><path d="M48 31q12 9 24 0M38 44q22 12 44 0M36 68q24-10 48 0M44 80q16-8 32 0"/></g>
${HDW('M74 30C90 42 90 70 74 84C82 66 82 44 74 30Z')}
<path d="M39 50C43 39 57 45 57 58C50 63 41 61 39 50Z" fill="#fff" stroke-width="3.6"/><path d="M81 50C77 39 63 45 63 58C70 63 79 61 81 50Z" fill="#fff" stroke-width="3.6"/>` },

  CM: { name: 'كابتن مارفل', en: 'Captain Marvel', role: 'القوة الكاملة: الخلاصة والوقاية', c1: '#1d3fa0', c2: '#c8102e', svg: `
<path d="M32 58C28 28 92 28 88 58C88 68 86 74 82 78L80 52C74 40 46 40 40 52L38 78C34 74 32 68 32 58Z" fill="#f0c24a"/>
<path d="${SH}" fill="#1d3fa0"/>
<path d="M40 100L46 140H74L80 100C70 106 50 106 40 100Z" fill="#c8102e"/>
<path d="M60 106l3.5 8 8.5.6-6.5 5.4 2 8.4L60 124l-7.5 4.4 2-8.4-6.5-5.4 8.5-.6z" fill="#ffc61a" stroke-width="2"/>
<path d="M44 99q16 8 32 0" stroke="#ffc61a" stroke-width="4" fill="none"/>
${NECK('#e6b994')}
<ellipse cx="60" cy="58" rx="21" ry="27" fill="#f3cfae"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M38 50C38 24 82 22 84 46C78 36 70 32 62 34C56 28 46 34 38 50Z" fill="#f0c24a"/>
<path d="M45 53l10-2M65 51l10 2" stroke-width="2.6"/>
<path d="M46 58q4-3 9 0M65 58q4-3 9 0" stroke-width="2.8" fill="none"/>
<path d="M53 75q7 3 14 0" fill="none" stroke-width="2.4"/>` },

  VS: { name: 'فيجن', en: 'Vision', role: 'المنطق الصافي: يرى كل عقدة', c1: '#1f8a3c', c2: '#c8102e', svg: `
<path d="M8 140C10 108 22 98 40 96H80C98 98 110 108 112 140Z" fill="#ffc61a"/>
<path d="M24 140C26 116 40 104 60 102C80 104 94 116 96 140Z" fill="#1f8a3c"/>
<path d="M60 106l10 14-10 14-10-14z" fill="#ffc61a" stroke-width="2"/>
<path d="M36 100L29 72L48 96ZM84 100L91 72L72 96Z" fill="#ffc61a"/>
${NECK('#a80d26')}
<ellipse cx="60" cy="58" rx="22" ry="28" fill="#c8102e"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M44 36q16-8 32 0M42 44q18-6 36 0" stroke-width="1.6" fill="none"/>
<path d="M60 30l6 6-6 6-6-6z" fill="#ffe14a" stroke-width="2"/><path d="M60 33l2.5 3-2.5 3-2.5-3z" fill="#fff" stroke="none"/>
<path d="M44 52l11 1M65 53l11-1" stroke-width="2.6"/>
<path d="M45 58h10M65 58h10" stroke-width="3"/>
<path d="M41 66l5 10M79 66l-5 10" stroke-width="1.5"/>
<path d="M53 77h14" stroke-width="2.4"/>` },

  PS: { name: 'سايلوك', en: 'Psylocke', role: 'نصل العقل: تفكيك البنية', c1: '#3b2a8a', c2: '#c8102e', svg: `
<path d="M24 66C12 26 108 26 96 66C104 96 100 118 92 130H28C20 118 16 96 24 66Z" fill="#5a2a9e"/>
<path d="${SH}" fill="#2b2f8a"/>
<path d="M34 112q26 10 52 0" stroke="#c8102e" stroke-width="6" fill="none"/>
${NECK('#e6b994')}
<ellipse cx="60" cy="58" rx="21" ry="27" fill="#f3cfae"/>
${SHADE('M72 34C84 44 84 70 70 82C78 66 78 46 72 34Z')}
<path d="M37 54C38 26 74 22 86 48C78 38 64 36 52 44C46 46 40 50 37 54Z" fill="#5a2a9e"/>
<path d="M70 50C76 42 86 44 86 50C82 52 78 56 74 60C72 56 70 54 70 50Z" fill="#ff4fd8" fill-opacity=".7" stroke="#c2186b" stroke-width="1.5"/>
<path d="M46 58q4-3 9 0M65 58q4-3 9 0" stroke-width="2.8" fill="none"/>
<path d="M53 75q7 4 14 0q-7 2-14 0Z" fill="#7d1d6b" stroke-width="2"/>` }
});

/* original villains: a hooded "bug" with the error it spreads printed on its chest */
function villain(key, name, en, c1, c2, glyph) {
  HEROES[key] = { name, en, role: 'الخصم: يمثّل الأخطاء الشائعة', c1, c2, villain: true, svg: `
<path d="M12 140C12 96 26 58 60 16C94 58 108 96 108 140Z" fill="${c1}"/>
<path d="M20 140C22 110 34 90 60 84C86 90 98 110 100 140Z" fill="#0d0d12"/>
<path d="M36 70C36 42 84 42 84 70L82 96C74 106 46 106 38 96Z" fill="#0d0d12"/>
<path d="M43 66l13 4-13 4zM77 66l-13 4 13 4z" fill="${c2}" stroke="${c2}" stroke-width="1.5"/>
<path d="M48 86q12-6 24 0" stroke="${c2}" stroke-width="2.2" fill="none"/>
<rect x="38" y="106" width="44" height="22" rx="3" fill="#0d0d12" stroke="${c2}" stroke-width="2"/>
<text x="60" y="122" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="13" font-weight="700" fill="${c2}" stroke="none">${glyph}</text>
${SHADE('M76 40C96 66 104 100 104 140H92C92 100 86 66 76 40Z')}` };
}
