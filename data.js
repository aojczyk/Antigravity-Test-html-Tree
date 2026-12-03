// ============================================================================
// 🚨 OBOWIĄZKOWY SCHEMAT WĘZŁA DLA AI (AI SCHEMA CONTRACT)
// Dodając nowy węzeł / wątek do NT_TREE_DATA, ZAWSZE uzupełnij pola:
//   featureId: "NAZWA-FUNKCJI-2026"    (WYMAGANE — unikalny kod [ID: ...])
//   chatId:    "<UUID konwersacji>"    (WYMAGANE — ID bieżącego wątku AI)
//   path:      "plik.html"             (WYMAGANE — plik źródłowy / prototyp)
//   status:    "ok" | "wip" | "warn" | "err" | "idea" | "test"
// ============================================================================
// Single Source of Truth dla Drzewa Prototypów Antigravity-Test-html
window.NT_TREE_DATA = {
  id: 'root',
  label: 'Antigravity-Test-html (Lab R&D)',
  path: 'index.html',
  status: 'ok',
  expanded: true,
  note: `## 🧪 Poligon Doświadczalny Prototypów — Antigravity-Test-html\n\n[▶ OTWÓRZ STRONĘ GŁÓWNĄ POLIGONU](http://localhost:3333/)\n\nNiezależne drzewko wszystkich prototypów, eksperymentów WebGL/AI i szkiców UI serwowanych na \`http://localhost:3333/\` (\`node static-server.js\` / \`URUCHOM-SERWER.bat\`).\n\n- **Zielone (\`ok\`)** = zatwierdzone kamienie milowe (\`approved-prototypes.json\`)\n- **Fioletowe (\`test\`)** = prototypy i warianty eksperymentalne R&D\n- **Kliknij pudełko (LPM)** — otwiera kartę z przyciskiem uruchomienia testu w przeglądarce.\n- **Prawy klik (PPM)** — Focus gałęzi, dodanie pod-węzła lub zmiana statusu.`,
  mdFiles: [],
  screenshots: [],
  children: [
    // 0. CICHY STRAŻNIK DRZEWKA
    {
      id: 'aud-tree-guardian',
      featureId: 'LAB-TREE-SYNC-GUARDIAN-2026',
      chatId: '439c6de3-4bfd-4d16-927d-fdf2ef4628b3',
      updatedAt: '2026-11-28',
      commits: ['bf37ff9'],
      label: 'Cichy strażnik drzewka (Matryca A/B + ID wątków + osobne repo)',
      path: 'scripts/check-tree-sync.mjs',
      status: 'ok',
      expanded: false,
      note: `## 🛡️ Cichy strażnik synchronizacji Drzewa Prototypów (Antigravity-Test-html-Tree)\n\nPorównuje zapamiętaną **Matrycę A** (\`../Antigravity-Test-html-Tree/.tree-snapshot.json\`) z aktualnymi plikami \`.html\` i \`.js\` w repozytorium \`Antigravity-Test-html\`.\n\n- **Osobne prywatne repo (\`Antigravity-Test-html-Tree\`, wątek \`439c6de3-4bfd-4d16-927d-fdf2ef4628b3\`):** całe drzewko, screeny i notatki wydzielone poza repo prototypów.\n- **Automatyczny odczyt ID wątków:** pobiera z lokalnego Antigravity tytuły i UUID ostatnich wątków (również zarchiwizowanych).\n- **Nigdy nie modyfikuje \`data.js\` sam** — generuje raport w \`../Antigravity-Test-html-Tree/sync-report.md\`.\n- **Komendy:** \`npm run tree:check\` (sprawdź zmiany) oraz \`npm run tree:snapshot\` (zapisz nową Matrycę A).`,
      mdFiles: [],
      screenshots: [],
      children: []
    },
    {
      id: 'aud-tree-timeline',
      featureId: 'LAB-GIT-TIMELINE-BOARD-VIEW-2026',
      chatId: '5b8956a0-d587-41e8-b954-c1a7f548644d',
      addedAt: '2026-11-26',
      commits: ['2c5e62d', 'e473bb4', 'f1423a1'],
      label: 'Oś czasu Git, filtr „Ze screenem” & widok Tablica',
      path: 'scripts/git-timeline.mjs',
      status: 'ok',
      expanded: false,
      note: `## 🕒 Oś czasu Git & Widok Tablica w Drzewku Prototypów\n\n- **\`scripts/git-timeline.mjs\` (\`npm run tree:timeline\`):** eksportuje historię commitów do \`../Antigravity-Test-html-Tree/git-timeline.js\`.\n- **\`index.html\` drzewka:** suwaki przedziału dat, filtr „Ze screenem” oraz widok **Tablica (Kanban)** z kolumnami statusów, przeciąganiem kart, gwiazdkami i miniaturami.`,
      mdFiles: [],
      screenshots: [],
      children: []
    },
    {
      id: 'aud-sync-antigravity',
      featureId: 'LAB-SYNC-ANTIGRAVITY-PC-LAPTOP-2026',
      chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
      label: 'Sync Antigravity (PC ↔ Laptop)',
      path: '../NewsroomTools/Sync_Antigravity_PC.bat',
      status: 'ok',
      expanded: false,
      note: `## 🔁 Ściągawka: Synchronizacja rozmów Antigravity (PC ↔ Laptop)\n\n1. **Kod prototypów + drzewko:** synchronizuje się przez GitHuba (\`git pull\` / \`git push\` na branchu \`main\`).\n2. **Wątki rozmów Antigravity:** synchronizuje skrypt \`Sync_Antigravity_PC.bat\` lub usługa **Syncthing** (\`https://127.0.0.1:8384\`).\n3. **Złota zasada:** przed uruchomieniem synchronizacji **zamknij Antigravity na OBU komputerach** (Laptop i PC).`,
      mdFiles: [],
      screenshots: [],
      children: []
    },

    // 1. SILNIKI WARP, PUPPET I SKLEJKI
    {
      id: 'lab-warp',
      featureId: 'LAB-WARP-PUPPET-2026',
      chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
      label: '1. Silniki Warp, Puppet & Sklejka',
      path: '1 ETAP-OK--poprawka-WARP-fix.html',
      status: 'ok',
      expanded: false,
      note: `## 🌀 Silniki Deformacji i Sklejek (ETAP 1–3)\n\nZatwierdzone prototypy transformacji siatkowej, pinezkowej i układów drag & drop.`,
      mdFiles: [],
      screenshots: [],
      children: [
        {
          id: 'lab-warp-1',
          featureId: 'LAB-WARP-ETAP1-2026',
          chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
          label: 'ETAP 1: Transform Warp (siatka)',
          path: '1 ETAP-OK--poprawka-WARP-fix.html',
          status: 'ok',
          expanded: false,
          note: `## 🕸️ Transform Warp — ETAP 1\n\n[▶ URUCHOM TEST](http://localhost:3333/1%20ETAP-OK--poprawka-WARP-fix.html)`,
          mdFiles: [],
          screenshots: [],
          children: []
        },
        {
          id: 'lab-warp-2',
          featureId: 'LAB-PUPPET-ETAP2-2026',
          chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
          label: 'ETAP 2: Puppet Warp (precyzyjne pinezki)',
          path: '2 ETAP-OK-edytor-warp-puppet-FIX-precyzyjne-pinezki.html',
          status: 'ok',
          expanded: false,
          note: `## 📍 Puppet Warp — ETAP 2\n\n[▶ URUCHOM TEST](http://localhost:3333/2%20ETAP-OK-edytor-warp-puppet-FIX-precyzyjne-pinezki.html)`,
          mdFiles: [],
          screenshots: [],
          children: []
        },
        {
          id: 'lab-sklejka-3',
          featureId: 'LAB-SKLEJKA-DND-ETAP3-2026',
          chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
          label: 'ETAP 3: Sklejka Drag & Drop',
          path: '3 ETAP-OK-sklejka-drag-and-drop.html',
          status: 'ok',
          expanded: false,
          note: `## 🧩 Sklejka Drag & Drop — ETAP 3\n\n[▶ URUCHOM TEST](http://localhost:3333/3%20ETAP-OK-sklejka-drag-and-drop.html)`,
          mdFiles: [],
          screenshots: [],
          children: []
        }
      ]
    },

    // 2. PHOTOSHOP AUTOBLEND & KOMPOZYCJA TŁA
    {
      id: 'lab-autoblend',
      featureId: 'LAB-AUTOBLEND-2026',
      chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
      label: '2. AutoBlend & Kompozycja Tła',
      path: 'TEST-photoshop-autoblend-v2.1-smart-arrange.html',
      status: 'ok',
      expanded: false,
      note: `## 🎭 Ewolucja silnika AutoBlend (v1.0 → v2.1) i kompozycji tła\n\nZatwierdzone wersje: \`autoblend-v21\`, \`autoblend-v20\`.`,
      mdFiles: [],
      screenshots: [],
      children: [
        {
          id: 'lab-ab-v21',
          featureId: 'LAB-AUTOBLEND-V21-2026',
          chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
          label: 'AutoBlend v2.1 (Smart Arrange) ⭐',
          path: 'TEST-photoshop-autoblend-v2.1-smart-arrange.html',
          status: 'ok',
          expanded: false,
          note: `## ✅ Zatwierdzony: AutoBlend v2.1 Smart Arrange\n\n[▶ URUCHOM TEST](http://localhost:3333/TEST-photoshop-autoblend-v2.1-smart-arrange.html)`,
          mdFiles: [],
          screenshots: [],
          children: []
        },
        {
          id: 'lab-ab-v20',
          featureId: 'LAB-AUTOBLEND-V20-2026',
          chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
          label: 'AutoBlend v2.0 (Multi) ⭐',
          path: 'TEST-photoshop-autoblend-v2.0-multi.html',
          status: 'ok',
          expanded: false,
          note: `## ✅ Zatwierdzony: AutoBlend v2.0 Multi\n\n[▶ URUCHOM TEST](http://localhost:3333/TEST-photoshop-autoblend-v2.0-multi.html)`,
          mdFiles: [],
          screenshots: [],
          children: []
        },
        {
          id: 'lab-ab-legacy',
          featureId: 'LAB-AUTOBLEND-HISTORIA-2026',
          chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
          label: 'Historia wersji v1.0 – v1.4',
          path: 'TEST-photoshop-autoblend.html',
          status: 'test',
          expanded: false,
          note: `Poprzednie iteracje algorytmu AutoBlend.`,
          mdFiles: [],
          screenshots: [],
          children: [
            { id: 'lab-ab-v14', featureId: 'LAB-AB-V14-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'AutoBlend v1.4', path: 'TEST-photoshop-autoblend-v1.4.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-photoshop-autoblend-v1.4.html)`, mdFiles: [], screenshots: [], children: [] },
            { id: 'lab-ab-v13', featureId: 'LAB-AB-V13-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'AutoBlend v1.3', path: 'TEST-photoshop-autoblend-v1.3.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-photoshop-autoblend-v1.3.html)`, mdFiles: [], screenshots: [], children: [] },
            { id: 'lab-ab-v12-2d', featureId: 'LAB-AB-V12-2D-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'AutoBlend v1.2 2D STABILNA', path: 'TEST-photoshop-autoblend-v1.2-2D-STABILNA.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-photoshop-autoblend-v1.2-2D-STABILNA.html)`, mdFiles: [], screenshots: [], children: [] },
            { id: 'lab-ab-v12', featureId: 'LAB-AB-V12-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'AutoBlend v1.2', path: 'TEST-photoshop-autoblend-v1.2.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-photoshop-autoblend-v1.2.html)`, mdFiles: [], screenshots: [], children: [] },
            { id: 'lab-ab-v11', featureId: 'LAB-AB-V11-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'AutoBlend v1.1', path: 'TEST-photoshop-autoblend-v1.1.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-photoshop-autoblend-v1.1.html)`, mdFiles: [], screenshots: [], children: [] },
            { id: 'lab-ab-v10', featureId: 'LAB-AB-V10-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'AutoBlend v1.0 STABILNA', path: 'TEST-photoshop-autoblend-v1.0-STABILNA.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-photoshop-autoblend-v1.0-STABILNA.html)`, mdFiles: [], screenshots: [], children: [] },
            { id: 'lab-ab-base', featureId: 'LAB-AB-BASE-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'AutoBlend (bazowy)', path: 'TEST-photoshop-autoblend.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-photoshop-autoblend.html)`, mdFiles: [], screenshots: [], children: [] }
          ]
        },
        { id: 'lab-blend-edge', featureId: 'LAB-EDGE-AWARE-BLEND-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Edge-Aware Blend', path: 'TEST-edge-aware-blend.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-edge-aware-blend.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-blend-int', featureId: 'LAB-INTELIGENTNY-BLEND-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Inteligentny Blend Warstwy', path: 'TEST-inteligentny-blend-warstwy.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-inteligentny-blend-warstwy.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-komp-kinowy', featureId: 'LAB-KOMPOZYCJA-KINOWY-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Kompozycja Tła (Blend Kinowy 3D)', path: 'TEST-kompozycja-tla-blend-kinowy-przestrzenny.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-kompozycja-tla-blend-kinowy-przestrzenny.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-komp-tla', featureId: 'LAB-KOMPOZYCJA-TLA-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Kompozycja Tła', path: 'TEST-kompozycja-tla.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-kompozycja-tla.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-mix-maski', featureId: 'LAB-MIX-MASKI-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Mix Maski', path: 'TEST-mix-maski.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-mix-maski.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-kolizja', featureId: 'LAB-KOLIZJA-PRZENIKANIE-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Kolizja i Przenikanie', path: 'TEST-kolizja-przenikanie.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-kolizja-przenikanie.html)`, mdFiles: [], screenshots: [], children: [] }
      ]
    },

    // 3. ŚWIATŁO, KOLOR, 3D LUT & SHADERY
    {
      id: 'lab-light-color',
      featureId: 'LAB-SWIATLO-KOLOR-2026',
      chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
      label: '3. Światło, Relighting & Kolor (Pixi/LUT)',
      path: 'TEST-dual-light-relighting.html',
      status: 'ok',
      expanded: false,
      note: `## 💡 Oświetlenie, Relighting, 3D LUT i Color Lab`,
      mdFiles: [],
      screenshots: [],
      children: [
        { id: 'lab-relighting', featureId: 'LAB-DUAL-LIGHT-RELIGHTING-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Dual-Light Relighting ⭐', path: 'TEST-dual-light-relighting.html', status: 'ok', expanded: false, note: `## ✅ Zatwierdzony: Dual-Light Relighting\n\n[▶ URUCHOM TEST](http://localhost:3333/TEST-dual-light-relighting.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-3d-lut', featureId: 'LAB-KINOWE-3D-LUT-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Kinowe 3D LUT', path: 'TEST-kinowe-3d-lut.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-kinowe-3d-lut.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-pixi-color', featureId: 'LAB-PIXI-SHADER-COLOR-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Pixi Shader Color Lab', path: 'TEST-pixi-shader-color-lab.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-pixi-shader-color-lab.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-temp-tester', featureId: 'LAB-TEMPERATURE-TESTER-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Temperature Tester', path: 'temperature_tester.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/temperature_tester.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-light-checker', featureId: 'LAB-LIGHT-CHECKER-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Light Checker', path: 'light-checker.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/light-checker.html)`, mdFiles: [], screenshots: [], children: [] }
      ]
    },

    // 4. DYM, OGIEŃ & EFEKTY 2.5D
    {
      id: 'lab-vfx-25d',
      featureId: 'LAB-VFX-25D-2026',
      chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
      label: '4. Dym, Ogień & Efekty 2.5D',
      path: 'TEST-smoke-blend-2.5d-layers.html',
      status: 'ok',
      expanded: false,
      note: `## 🔥 Warstwowe efekty dymu, ognia i głębi 2.5D\n\nZatwierdzony kamień milowy: \`smoke-25d\`.`,
      mdFiles: [],
      screenshots: [],
      children: [
        { id: 'lab-smoke-25d', featureId: 'LAB-SMOKE-25D-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Smoke Blend 2.5D Layers ⭐', path: 'TEST-smoke-blend-2.5d-layers.html', status: 'ok', expanded: false, note: `## ✅ Zatwierdzony: Smoke 2.5D\n\n[▶ URUCHOM TEST](http://localhost:3333/TEST-smoke-blend-2.5d-layers.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-fire-25d', featureId: 'LAB-FIRE-25D-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Fire Blend 2.5D Layers', path: 'TEST-fire-blend-2.5d-layers.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-fire-blend-2.5d-layers.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-smoke-single-blend', featureId: 'LAB-SINGLE-SMOKE-BLEND-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Single Photo Smoke Blend', path: 'TEST-single-photo-smoke-blend.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-single-photo-smoke-blend.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-smoke-single-depth', featureId: 'LAB-SINGLE-SMOKE-DEPTH-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Single Photo Smoke Depth', path: 'TEST-single-photo-smoke-depth.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-single-photo-smoke-depth.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-galeria-plomieni', featureId: 'LAB-GALERIA-PLOMIENI-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Galeria Płomieni', path: 'galeria-plomieni.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/galeria-plomieni.html)`, mdFiles: [], screenshots: [], children: [] }
      ]
    },

    // 5. WYCINANIE AI, GŁĘBIA & SALIENCY
    {
      id: 'lab-ai-cutout',
      featureId: 'LAB-AI-CUTOUT-DEPTH-2026',
      chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
      label: '5. Wycinanie AI, Głębia & Saliency',
      path: 'TEST-glebia-depth-anything.html',
      status: 'ok',
      expanded: false,
      note: `## 🤖 Modele AI: Depth Anything, BiRefNet, RMBG-2, Saliency\n\nZatwierdzone: \`depth-bokeh\`, \`cutout-ai\`.`,
      mdFiles: [],
      screenshots: [],
      children: [
        { id: 'lab-depth-anything', featureId: 'LAB-DEPTH-ANYTHING-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Głębia Depth Anything (Bokeh) ⭐', path: 'TEST-glebia-depth-anything.html', status: 'ok', expanded: false, note: `## ✅ Zatwierdzony: Depth Bokeh\n\n[▶ URUCHOM TEST](http://localhost:3333/TEST-glebia-depth-anything.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-cutout-engine', updatedAt: '2026-12-03', commits: ['c6a9531'], featureId: 'LAB-NOWY-SILNIK-WYCINANIA-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Nowy Silnik Wycinania AI ⭐', path: 'TEST-nowy-silnik-wycinania.html', status: 'ok', expanded: false, note: `## ✅ Zatwierdzony: Cutout AI\n\nAktualizacja: \`studioludens/birefnet-lite-512\` + WebGPU.\n\n[▶ URUCHOM TEST](http://localhost:3333/TEST-nowy-silnik-wycinania.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-birefnet', updatedAt: '2026-12-03', commits: ['c6a9531'], featureId: 'LAB-BIREFNET-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'BiRefNet', path: 'TEST-birefnet.html', status: 'test', expanded: false, note: `Aktualizacja: \`studioludens/birefnet-lite-512\` + WebGPU.\n\n[▶ URUCHOM TEST](http://localhost:3333/TEST-birefnet.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-rmbg2', featureId: 'LAB-RMBG2-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'RMBG-2', path: 'TEST-rmbg2.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-rmbg2.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-saliency', featureId: 'LAB-SALIENCY-POROWNANIE-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Saliency (Porównanie)', path: 'TEST-saliency-porownanie.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-saliency-porownanie.html)`, mdFiles: [], screenshots: [], children: [] }
      ]
    },

    // 6. SZKICOWNIK, STREET ART & WEKTORY
    {
      id: 'lab-drawing',
      featureId: 'LAB-SZKICOWNIK-WEKTORY-2026',
      chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
      label: '6. Szkicownik, Street Art & Wektory',
      path: 'TEST-szkicownik-sketchbook.html',
      status: 'ok',
      expanded: false,
      note: `## 🎨 Rysowanie, Street Art i Generator Wektorów\n\nZatwierdzone: \`sketchbook\`, \`street-art\`, \`bubbles\`.`,
      mdFiles: [],
      screenshots: [],
      children: [
        { id: 'lab-sketchbook', featureId: 'LAB-SKETCHBOOK-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Szkicownik Pro (Sketchbook) ⭐', path: 'TEST-szkicownik-sketchbook.html', status: 'ok', expanded: false, note: `## ✅ Zatwierdzony: Szkicownik Pro\n\n[▶ URUCHOM TEST](http://localhost:3333/TEST-szkicownik-sketchbook.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-street-art', featureId: 'LAB-STREET-ART-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Street Art / Kreskówka ⭐', path: 'TEST-street-art-kreskowka.html', status: 'ok', expanded: false, note: `## ✅ Zatwierdzony: Street Art\n\n[▶ URUCHOM TEST](http://localhost:3333/TEST-street-art-kreskowka.html)`, mdFiles: [], screenshots: [], children: [] },
        {
          id: 'lab-ai-raster-duotone',
          featureId: 'LAB-AI-RASTER-TUSZ-DUOTONE-2026',
          chatId: '548a24d0-f8b3-4702-b9c4-ce73f4e5d42d',
          addedAt: '2026-11-27',
          commits: ['e698b8c'],
          label: 'AI Raster, Tusz & Dwubarwne Studio (ONNX + XDoG + Halftone)',
          path: 'TEST-ai-raster-dwubarwne.html',
          status: 'test',
          expanded: false,
          note: `## 🖋️ AI Raster, Tusz & Dwubarwne Studio\n\n[▶ URUCHOM TEST W PRZEGLĄDARCE](http://localhost:3333/TEST-ai-raster-dwubarwne.html)\n\n- **ID wątku AI:** \`548a24d0-f8b3-4702-b9c4-ce73f4e5d42d\` (*Open-Source Halftone And Duotone Models*)\n- **Silniki:** Microsoft ONNX Runtime Web (*Informative Drawings* WebGPU/WASM), detekcja krawędzi **XDoG** (Extended Difference-of-Gaussians), raster gazetowy **Halftone LPI**, **Blue Noise Dithering** oraz presety **Duotone** (styl prasowy / komiksowy / plakatowy).`,
          mdFiles: [],
          screenshots: [],
          children: []
        },
        { id: 'lab-wektory', featureId: 'LAB-GENERATOR-WEKTOROW-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Generator Wektorów', path: 'TEST-generator-wektorow.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/TEST-generator-wektorow.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-bubble-ai', featureId: 'LAB-VIEW-AI-BUBBLE-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'AI Bubble Preview ⭐', path: 'view-ai-bubble.html', status: 'ok', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/view-ai-bubble.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-actual-svg', featureId: 'LAB-VIEW-ACTUAL-SVG-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'View Actual SVG', path: 'view-actual-svg.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/view-actual-svg.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-stroke-only', featureId: 'LAB-STROKE-ONLY-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Stroke Only', path: 'stroke-only.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/stroke-only.html)`, mdFiles: [], screenshots: [], children: [] }
      ]
    },

    // 7. SZKICE UI & PODGLĄDY DIAGNOSTYCZNE
    {
      id: 'lab-ui-debug',
      featureId: 'LAB-UI-SZKICE-DEBUG-2026',
      chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a',
      label: '7. Szkice UI, Bento & Testy Diagnostyczne',
      path: 'SZKIC-BENTO-START.html',
      status: 'test',
      expanded: false,
      note: `## 📐 Szkice interfejsu Bento oraz narzędzia podglądu/debugowania`,
      mdFiles: [],
      screenshots: [],
      children: [
        { id: 'lab-bento', featureId: 'LAB-BENTO-START-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'SZKIC Bento Start', path: 'SZKIC-BENTO-START.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/SZKIC-BENTO-START.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-bento-netflix', featureId: 'LAB-BENTO-NETFLIX-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'SZKIC Bento Start (Netflix)', path: 'SZKIC-BENTO-START-netflix.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/SZKIC-BENTO-START-netflix.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-zoom-ideal', featureId: 'LAB-ZOOM-IDEAL-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Zoom Ideal', path: 'zoom-ideal.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/zoom-ideal.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-zoom-unify', featureId: 'LAB-ZOOM-UNIFY-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Zoom Unify Test', path: 'zoom-unify-test.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/zoom-unify-test.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-debug-layers', featureId: 'LAB-DEBUG-LAYERS-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Debug Layers', path: 'debug-layers.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/debug-layers.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-concentric', featureId: 'LAB-CONCENTRIC-PREVIEW-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Concentric Preview', path: 'concentric-preview.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/concentric-preview.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-final-cmp', featureId: 'LAB-FINAL-COMPARISON-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Final Preview Comparison', path: 'final-preview-comparison.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/final-preview-comparison.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-snap-false', featureId: 'LAB-SNAP-FALSE-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Snap False Preview', path: 'snap-false-preview.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/snap-false-preview.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-corners', featureId: 'LAB-CORNERS-PREVIEW-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Test Corners Preview', path: 'test-corners-preview.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/test-corners-preview.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-scratch-view', featureId: 'LAB-SCRATCH-VIEW-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Scratch View', path: 'scratch-view.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/scratch-view.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-dowod-komp', featureId: 'LAB-DOWOD-KOMPOZYCJI-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Dowód Kompozycji', path: 'dowod_kompozycji.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/dowod_kompozycji.html)`, mdFiles: [], screenshots: [], children: [] },
        { id: 'lab-dowod-wideo', featureId: 'LAB-DOWOD-WIDEO-2026', chatId: 'aaca347a-af0d-4dc9-b80e-bc7aa9369b6a', label: 'Dowód Wideo B-Roll', path: 'dowod_wideo_broll.html', status: 'test', expanded: false, note: `[▶ URUCHOM TEST](http://localhost:3333/dowod_wideo_broll.html)`, mdFiles: [], screenshots: [], children: [] }
      ]
    }
  ]
};
