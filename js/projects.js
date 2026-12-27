/*
 * Projektdata för Jonatan A Designs.
 *
 * Lägg till ett nytt projekt:
 *   1. Skapa public/projects/<slug>/images och public/projects/<slug>/videos
 *   2. Lägg till ett objekt nedan med samma slug.
 * Startsidan och projektsidan (project.html?p=<slug>) byggs automatiskt.
 */
window.SITE = {
  name: "Jonatan A Designs",

  // Stor video högst upp på startsidan.
  heroVideo: "public/projects/headphones/videos/Video_render_Jonatan_Alexandersson0001-0240.mp4",
  heroPoster: "public/projects/headphones/images/Renderbluebackground_Jonatan_Alexandersson.png",

  // Showreel-sidan (showreel.html): färdiga produktanimationer, i ordning.
  // Lägg gärna en samlad film i public/showreel/ och lägg till den först här.
  showreel: [
    { title: "Headphones", subtitle: "Product animation", project: "headphones",
      src: "public/projects/headphones/videos/Video_render_Jonatan_Alexandersson0001-0240.mp4" },
    { title: "Camera", subtitle: "Product animation", project: "camera",
      src: "public/projects/camera/videos/0001-1152.mp4" },
    { title: "Shoes", subtitle: "Turntable animation", project: "shoes",
      src: "public/projects/shoes/videos/Sida_0001-0240.mp4" },
    { title: "Headphones", subtitle: "Wireframe study", project: "headphones",
      src: "public/projects/headphones/videos/Wireframe_Jonatan_Alexandersson.mp4" }
  ],

  // Optimerade bilder: när true laddas .png som WebP från en "web"-undermapp,
  // t.ex. images/sko_1.png -> images/web/sko_1.webp. Originalen rörs inte.
  useWebp: true,

  // Porträtt på Info-sidan. Lägg bilden här (t.ex. som .webp eller .jpg).
  // Saknas filen visas en neutral platshållare.
  portrait: "public/branding/portrait.webp",

  // Kontaktuppgifter. Tomma fält visas som inaktiva ikoner.
  contact: {
    name: "Jonatan Alexandersson",
    email: "jonte89_2@hotmail.com",
    instagram: "",  // t.ex. "https://instagram.com/..."
    linkedin: ""    // t.ex. "https://linkedin.com/in/..."
  },

  // Program på Info-sidan. Lägg till "logo": "public/branding/tools/<fil>.svg"
  // för att visa en riktig programlogotyp; annars visas en diskret monogram-ruta.
  tools: [
    { name: "Blender",                 mark: "Bl" },
    { name: "Maya",                    mark: "Ma" },
    { name: "ZBrush",                  mark: "Zb" },
    { name: "Houdini",                 mark: "Ho" },
    { name: "Unreal Engine",           mark: "Ue" },
    { name: "Unity",                   mark: "Un" },
    { name: "Substance 3D Painter",    mark: "Pt" },
    { name: "Substance 3D Designer",   mark: "Ds" },
    { name: "Substance 3D Sampler",    mark: "Sa" },
    { name: "RealityScan",             mark: "Rs" },
    { name: "Fusion 360",              mark: "F3" },
    { name: "Photoshop",               mark: "Ps" },
    { name: "After Effects",           mark: "Ae" }
  ],

  // Stora bilder och videor längre ner på startsidan.
  // layout: "full" (hela bredden) eller "pair" (två bredvid varandra, items: [..]).
  showcase: [
    {
      layout: "full", type: "video", project: "headphones",
      src: "public/projects/headphones/videos/Wireframe_Jonatan_Alexandersson.mp4",
      caption: "Headphones — wireframe study"
    },
    {
      layout: "pair", project: "camera",
      items: [
        { type: "image", src: "public/projects/camera/images/Jonatan_Alexandersson_Render_closeup_png.png", caption: "Camera — top plate detail" },
        { type: "image", src: "public/projects/camera/images/Jonatan_Alexandersson_Render_8.png", caption: "Camera — studio render" }
      ]
    },
    {
      layout: "full", type: "video", project: "eyewear",
      src: "public/projects/eyewear/videos/turntable_ren_flaska0001-0250.mp4",
      caption: "Eyewear — turntable animation"
    },
    {
      layout: "pair", project: "eyewear",
      items: [
        { type: "image", src: "public/projects/eyewear/images/Brillor_1_helbild_3840_2160.png", caption: "Eyewear — full view" },
        { type: "image", src: "public/projects/eyewear/images/Brillor_2_närbild_3840_2160.png", caption: "Eyewear — temple detail" }
      ]
    },
    {
      layout: "full", type: "video", project: "shoes",
      src: "public/projects/shoes/videos/Sida_0001-0240.mp4",
      caption: "Shoes — turntable animation"
    },
    {
      layout: "pair", project: "shoes",
      items: [
        { type: "image", src: "public/projects/shoes/images/sko_framsida.png", caption: "Shoes — front view" },
        { type: "image", src: "public/projects/shoes/images/sko_1.png", caption: "Shoes — detail" }
      ]
    },
    {
      layout: "full", type: "image", project: "camera",
      src: "public/projects/camera/images/Jonatan_Alexandersson_Render_17_png.png",
      caption: "Camera — hero render"
    }
  ]
};

/*
 * PROJEKTSIDOR – sections, uppifrån och ned. Tillgängliga typer:
 *
 *   { type: "full", src, bleed?, natural?, poster?, alt? }
 *       Helbild eller loopande animation (.mp4) i full bredd.
 *       bleed: true = kant till kant högst upp. natural: true = videons egna proportioner.
 *   { type: "pair", items: [{ src, alt }, { src, alt }] }
 *       Två bredvid varandra. Bilder eller korta .mp4-klipp (loopar ljudlöst).
 *   { type: "clips", items: [{ src, poster?, alt? }, ...] }
 *       En rad med 1–3 korta animationer som loopar ljudlöst, t.ex. olika
 *       kameravinklar och närbilder från Blender. Lägg flera "clips"-rader mellan bilderna.
 *   { type: "title" }                 Projektnamn, Discipline och Software.
 *   { type: "info", src, heading, text: ["stycke", ...] }
 *       Bild till vänster, text och Software & Tools till höger.
 *   { type: "breakdowns", heading, items: [...] }
 *       Wireframe/breakdowns. Visas bara när items finns. { src, film: true } = spelare med ljud.
 *   { type: "video", heading, src, poster }
 *       Hela produktfilmen med play-knapp (ljud spelas om filen har ljudspår).
 *
 * Tom src ("") ger en ljusgrå platshållare som håller platsen i layouten.
 *
 * Tips: lägg nya klipp i public/projects/<projekt>/videos/clips/ för att hålla ordning.
 */
window.PROJECTS = [
  {
    slug: "headphones",
    title: "Headphones",
    category: "Product design · 3D",
    year: "",
    description: "",
    tools: [],   // fyll i programmen du använde
    // Samma struktur som Fujifilm-sidan. Tomma src ("") = platshållare tills bilden finns.
    sections: [
      { type: "full", bleed: true, natural: true,
        src: "public/projects/headphones/videos/Video_render_Jonatan_Alexandersson0001-0240.mp4",
        poster: "public/projects/headphones/images/Renderbluebackground_Jonatan_Alexandersson.png",
        alt: "Headphones – product animation" },
      { type: "pair", items: [
        { src: "public/projects/headphones/images/Renderbluebackground_Jonatan_Alexandersson.png", alt: "Headphones – studio render" },
        { src: "" }   // platshållare: rendering 2
      ] },
      { type: "title" },
      { type: "clips", items: [] },   // korta loopande animationer, t.ex. { src: "public/projects/<projekt>/videos/clips/klipp1.mp4" }
      { type: "full", src: "" },   // platshållare: närbild
      { type: "info", src: "",     // platshållare: bild till informationssektionen
        heading: "About the project",
        text: [] },  // projekttext skrivs senare
      { type: "breakdowns", heading: "Wireframe & Breakdowns", items: [
        { src: "public/projects/headphones/videos/Wireframe_Jonatan_Alexandersson.mp4",
          film: true,
          poster: "public/projects/headphones/images/Renderbluebackground_Jonatan_Alexandersson.png" }
      ] },
      // Produktfilmen. Nuvarande fil saknar ljudspår – byt mot den färdiga filmen när den finns.
      { type: "video", heading: "Product film",
        src: "public/projects/headphones/videos/Video_render_Jonatan_Alexandersson0001-0240.mp4",
        poster: "public/projects/headphones/images/Renderbluebackground_Jonatan_Alexandersson.png" }
    ],
    cover: "public/projects/headphones/images/Renderbluebackground_Jonatan_Alexandersson.png",
    preview: "public/projects/headphones/videos/Video_render_Jonatan_Alexandersson0001-0240.mp4",
    images: [
      "public/projects/headphones/images/Renderbluebackground_Jonatan_Alexandersson.png"
    ],
    videos: [
      "public/projects/headphones/videos/Video_render_Jonatan_Alexandersson0001-0240.mp4",
      "public/projects/headphones/videos/Wireframe_Jonatan_Alexandersson.mp4"
    ]
  },
  {
    slug: "camera",
    title: "Camera",               // namn på startsidans kort
    name: "Fujifilm X100F",        // rubrik på projektsidan
    category: "Product visualisation · 3D",
    year: "",
    description: "",
    tools: ["Blender", "Substance 3D Designer", "Substance 3D Sampler", "After Effects"],

    // Egen layout för projektsidan, uppifrån och ned.
    // Typer: full, pair, info, video, breakdowns.
    sections: [
      // Animationen först: full bredd, autoplay, loop, ljudlös, originalproportioner (16:9, 4K).
      // Använder en kopia UTAN ljudspår (videos/web/…_loop.mp4): med ljudspåret kan en ljudlös
      // autoplay-video frysa i webbläsare utan aktiv ljudenhet. Bildkvaliteten är identisk
      // (ingen omkodning). Originalfilen med musik används av produktfilmen längre ner.
      { type: "full", bleed: true, natural: true,
        src: "public/projects/camera/videos/web/0001-1152_loop.mp4",
        poster: "public/projects/camera/images/Jonatan_Alexandersson_Render_6.png",
        alt: "Fujifilm X100F – product animation" },
      { type: "pair", items: [
        { src: "public/projects/camera/images/Jonatan_Alexandersson_Render_8.png", alt: "Fujifilm X100F – three-quarter view" },
        { src: "public/projects/camera/images/Jonatan_Alexandersson_Render_17_png.png", alt: "Fujifilm X100F – side view" }
      ] },
      { type: "title" },
      { type: "clips", items: [] },   // korta loopande animationer, t.ex. { src: "public/projects/<projekt>/videos/clips/klipp1.mp4" }
      // Närbilder
      { type: "full",
        src: "public/projects/camera/images/Jonatan_Alexandersson_Render_closeup_png.png",
        alt: "Fujifilm X100F – top plate close-up" },
      { type: "full",
        src: "public/projects/camera/images/Jonatan_Alexandersson_Render_19_png.png",
        alt: "Fujifilm X100F – rear view" },
      { type: "info",
        src: "public/projects/camera/images/Jonatan_Alexandersson_Render_6.png",
        alt: "Fujifilm X100F – front render",
        heading: "About the project",
        text: [
          "The main focus of this Fujifilm X100F project was to create a photorealistic 3D product visualization, with particular attention to modeling, materials, lighting, and the small details of the camera.",
          "The camera was modeled in Blender, with a focus on recreating its distinctive design and realistic surface details. Substance 3D Designer and Substance 3D Sampler were used as part of my material and texturing workflow.",
          "I experimented with cinematic lighting, reflections, camera movement, and composition to create a realistic and visually engaging product presentation. The final animation was edited in After Effects, combining typography, transitions, and music."
        ] },
      { type: "breakdowns", heading: "Wireframe & Breakdowns",
        items: []   // lägg wireframe-/breakdown-bilder här när de finns (tom = dold)
      },
      // Hela produktfilmen med play-knapp och ljud (musik)
      { type: "video", heading: "Product film",
        src: "public/projects/camera/videos/0001-1152.mp4",
        poster: "public/projects/camera/images/Jonatan_Alexandersson_Render_6.png" }
    ],
    cover: "public/projects/camera/images/Jonatan_Alexandersson_Render_6.png",
    preview: "public/projects/camera/videos/0001-1152.mp4",
    images: [
      "public/projects/camera/images/Jonatan_Alexandersson_Render_6.png",
      "public/projects/camera/images/Jonatan_Alexandersson_Render_closeup_png.png",
      "public/projects/camera/images/Jonatan_Alexandersson_Render_8.png",
      "public/projects/camera/images/Jonatan_Alexandersson_Render_17_png.png",
      "public/projects/camera/images/Jonatan_Alexandersson_Render_19_png.png"
    ],
    videos: [
      "public/projects/camera/videos/0001-1152.mp4"
    ]
  },
  {
    slug: "shoes",
    title: "Shoes",
    category: "Footwear design · 3D",
    year: "",
    description: "",
    tools: [],   // fyll i programmen du använde, t.ex. ["Blender", "Substance 3D Painter"]
    // Samma struktur som Fujifilm-sidan.
    sections: [
      { type: "full", bleed: true, natural: true,
        src: "public/projects/shoes/videos/Sida_0001-0240.mp4",
        poster: "public/projects/shoes/images/sko_sida.png",
        alt: "Shoe – product animation" },
      { type: "pair", items: [
        { src: "public/projects/shoes/images/sko_framsida.png", alt: "Shoe – three-quarter view" },
        { src: "public/projects/shoes/images/sko_1.png", alt: "Shoe – front view" }
      ] },
      { type: "title" },
      { type: "clips", items: [] },   // korta loopande animationer, t.ex. { src: "public/projects/<projekt>/videos/clips/klipp1.mp4" }
      { type: "full",
        src: "public/projects/shoes/images/sko_2.png",
        alt: "Shoe – lacing close-up" },
      { type: "full",
        src: "public/projects/shoes/images/Jonatan_Alexandersson_Render_19_png.png",
        alt: "Shoe – floating render" },
      { type: "info",
        src: "public/projects/shoes/images/sko_sida.png",
        alt: "Shoe – side view",
        heading: "About the project",
        text: [] },  // projekttext skrivs senare
      { type: "breakdowns", heading: "Wireframe, Materials & Breakdowns",
        items: [] },  // visas när material finns
      // Produktfilmen. Nuvarande fil saknar ljudspår – byt mot den färdiga filmen när den finns.
      { type: "video", heading: "Product film",
        src: "public/projects/shoes/videos/Sida_0001-0240.mp4",
        poster: "public/projects/shoes/images/sko_sida.png" }
    ],
    cover: "public/projects/shoes/images/sko_sida.png",
    preview: "public/projects/shoes/videos/Sida_0001-0240.mp4",
    images: [
      "public/projects/shoes/images/sko_sida.png",
      "public/projects/shoes/images/sko_framsida.png",
      "public/projects/shoes/images/sko_1.png",
      "public/projects/shoes/images/sko_2.png",
      "public/projects/shoes/images/Jonatan_Alexandersson_Render_19_png.png"
    ],
    videos: [
      "public/projects/shoes/videos/Sida_0001-0240.mp4"
    ]
  },
  {
    slug: "eyewear",
    title: "Eyewear",
    category: "Product design · 3D",
    year: "",
    description: "",
    tools: [],
    // Samma struktur som Fujifilm-sidan. Tomma src ("") = platshållare tills bilden finns.
    sections: [
      { type: "full", bleed: true, natural: true,
        src: "public/projects/eyewear/videos/turntable_ren_flaska0001-0250.mp4",
        poster: "public/projects/eyewear/images/Brillor_1_helbild_3840_2160.png",
        alt: "Eyewear – turntable animation" },
      { type: "pair", items: [
        { src: "public/projects/eyewear/images/Brillor_1_helbild_3840_2160.png", alt: "Eyewear – full view" },
        { src: "public/projects/eyewear/images/Brillor_2_närbild_3840_2160.png", alt: "Eyewear – temple close-up" }
      ] },
      { type: "title" },
      { type: "clips", items: [] },   // korta loopande animationer, t.ex. { src: "public/projects/<projekt>/videos/clips/klipp1.mp4" }
      { type: "full", src: "" },   // platshållare: närbild
      { type: "info", src: "",     // platshållare: bild till informationssektionen
        heading: "About the project",
        text: [] },  // projekttext skrivs senare
      { type: "breakdowns", heading: "Wireframe & Breakdowns",
        items: [] },  // visas när material finns
      // Produktfilmen. Nuvarande fil saknar ljudspår – byt mot den färdiga filmen när den finns.
      { type: "video", heading: "Product film",
        src: "public/projects/eyewear/videos/turntable_ren_flaska0001-0250.mp4",
        poster: "public/projects/eyewear/images/Brillor_1_helbild_3840_2160.png" }
    ],
    cover: "public/projects/eyewear/images/Brillor_1_helbild_3840_2160.png",
    preview: "public/projects/eyewear/videos/turntable_ren_flaska0001-0250.mp4",
    images: [
      "public/projects/eyewear/images/Brillor_1_helbild_3840_2160.png",
      "public/projects/eyewear/images/Brillor_2_närbild_3840_2160.png"
    ],
    videos: [
      "public/projects/eyewear/videos/turntable_ren_flaska0001-0250.mp4"
    ]
  }
];
