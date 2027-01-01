/*
 * Innehåll för V05–V07 (samma i alla tre). Texterna kommer från js/projects.js och info.html i originalet.
 * images = [filnamn i img/ utan storlek, beskrivning, "wide" | "half"]
 * year   = året enligt renderingsfilernas datum. Tom sträng = visas inte.
 */
window.DATA = {
  contact: { name: "Jonatan Alexandersson", email: "jonte89_2@hotmail.com", instagram: "", linkedin: "" },
  cv: "",        // t.ex. "files/Jonatan_Alexandersson_CV.pdf" – knappen visas när en fil är angiven
  portrait: "",  // t.ex. "img/portrait.webp" – bilden visas när en fil är angiven

  // Introts klipp: starttid i sekunder och vilken produkt som visas (följer klippningen i media/intro.mp4).
  intro: [[0, "camera"], [0.708, "headphones"], [1.917, "shoes"], [3.708, "drill"], [5.958, "camera"]],

  // process, software och techniques: Jonatans egna texter (2026-12-31). Lägg bara till program som faktiskt använts.
  projects: [
    { id: "camera", name: "Fujifilm X100F", category: "Product Visualization", year: "2026",
      cover: "camera-front", loop: "camera", film: "camera-film",
      overview: "The main focus of this Fujifilm X100F project was to create a photorealistic 3D product visualization, with particular attention to modeling, materials, lighting, and the small details of the camera.",
      process: [
        "I modeled the camera in Blender and created the materials in Substance 3D Designer. I developed seamless, tileable textures that allowed me to reuse surface patterns across the model while optimizing texture usage and maintaining consistent visual detail.",
        "All decals were applied using alpha masks, giving me precise control over the placement and transparency of logos, lettering and markings without requiring additional modeled geometry."
      ],
      software: ["Blender", "Substance 3D Designer"],
      techniques: ["Hard Surface Modeling", "Procedural Materials", "Seamless Tiling", "Alpha Masking", "Decal Application", "Product Visualization"],
      images: [["camera-angle", "Fujifilm X100F, three-quarter view", "half"],
        ["camera-side", "Fujifilm X100F, side view", "half"],
        ["camera-top", "Fujifilm X100F, top plate close-up", "wide"],
        ["camera-back", "Fujifilm X100F, rear view", "half"],
        ["camera-front", "Fujifilm X100F, front render", "half"]] },
    { id: "drill", name: "Power Drill", category: "Product Visualization", year: "2026",
      cover: "drill-1", loop: "drill",
      overview: "A 3D visualization of a power drill, presented as a studio render and an animation in which the product comes apart and reassembles.",
      process: [
        "I modeled the lower section of the power drill in Autodesk Fusion 360 using CAD modeling techniques. I then continued the modeling process in Blender, where I created the remaining components and refined the overall shape and details.",
        "For the materials and texturing, I used Substance 3D Painter to develop the different surface finishes and bring the product to life."
      ],
      software: ["Autodesk Fusion 360", "Blender", "Substance 3D Painter"],
      techniques: ["CAD Modeling", "Hard Surface Modeling", "3D Texturing", "Material Creation", "Product Visualization"],
      images: [["drill-1", "Power drill, studio render", "wide"]] },
    { id: "shoes", name: "Shoes", category: "Footwear Design", year: "2026",
      cover: "shoes-angle", loop: "shoes",
      overview: "A 3D visualization of a shoe, presented in studio renders and a turntable animation that shows it from every side.",
      process: [
        "I modeled the shoe in Blender, focusing on its silhouette, proportions and individual components. I then used Substance 3D Painter to create and apply the materials, exploring different surface textures and finishes across the shoe."
      ],
      software: ["Blender", "Substance 3D Painter"],
      techniques: ["3D Modeling", "Surface Detailing", "Material Creation", "3D Texturing", "Product Visualization"],
      images: [["shoes-front", "Shoe, front view", "half"],
        ["shoes-side", "Shoe, side view", "half"],
        ["shoes-laces", "Shoe, lacing close-up", "wide"],
        ["shoes-float", "Shoe, floating render", "half"],
        ["shoes-angle", "Shoe, three-quarter view", "half"]] },
    { id: "headphones", name: "Headphones", category: "Product Design", year: "2026",
      cover: "headphones-1", loop: "headphones", wireframe: "headphones-wireframe",
      overview: "A 3D visualization of a pair of headphones, presented as a studio render, a turntable animation and a wireframe film.",
      process: [
        "I modeled the headphones in Blender, working with the curved forms and individual components that define the product. I used Substance 3D Painter to create the materials and textures, focusing on the contrast between different surface finishes and the way they respond to light."
      ],
      software: ["Blender", "Substance 3D Painter"],
      techniques: ["Hard Surface Modeling", "3D Modeling", "Material Creation", "3D Texturing", "Product Visualization"],
      images: [["headphones-1", "Headphones, studio render", "wide"]] }
  ],

  // Spelgrafik från Futuregames. Fliken "Game Art" och sidan visas först när listan har minst ett projekt.
  // { name, category, year, overview, process: [..], software: [..], techniques: [..],
  //   images: [["games/fil.webp", "beskrivning", "wide" | "half"]], film: "games/film.mp4", poster: "games/film.webp" }   (allt utom name är valfritt)
  games: [],

  // Stora stillbilder på startsidan: [projekt, bild, "wide" | "half"]
  stills: [["camera", "camera-angle", "half"], ["shoes", "shoes-side", "half"], ["drill", "drill-1", "half"], ["headphones", "headphones-1", "half"]],

  about: [
    "Hello there! I'm Jonatan, a passionate 3D artist currently studying Visual Computer Graphics at Yrgo in Gothenburg. Before that, I studied Game Art at Futuregames and 3D Animation at University West.",
    "I have a strong interest in product visualization, animation, and creating both realistic and stylized 3D art. During my time at Futuregames, I also founded Nightheaven Games, an independent game development studio, which has given me valuable experience in creative problem-solving and bringing ideas to life.",
    "I enjoy combining artistic creativity with technology, exploring procedural workflows, photogrammetry, CAD modeling, and AI-assisted workflows. I'm skilled at integrating AI into my creative process to improve efficiency and explore new possibilities.",
    "I'm a driven, easy-going team player with a strong work ethic and a passion for learning. My previous experience in healthcare has also taught me the importance of communication, collaboration, and responsibility."
  ],
  tools: ["Blender", "Maya", "ZBrush", "Houdini", "Unreal Engine", "Unity", "Substance 3D Painter", "Substance 3D Designer", "Substance 3D Sampler", "RealityScan", "Fusion 360", "Photoshop", "After Effects"]
};
