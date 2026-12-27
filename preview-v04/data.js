/*
 * Innehåll för V04 – Graphite Studio. Texterna kommer från js/projects.js och info.html i originalet.
 * light  = färgen som studioljuset i bakgrunden får när projektet visas.
 * images = [filnamn i img/ utan storlek, beskrivning, "wide" | "half"]
 * year   = året enligt renderingsfilernas datum. Tom sträng = visas inte.
 */
window.DATA = {
  contact: { name: "Jonatan Alexandersson", email: "jonte89_2@hotmail.com", phone: "+46 76 205 82 07", instagram: "", linkedin: "" },
  cv: "",        // t.ex. "files/Jonatan_Alexandersson_CV.pdf" – knappen visas när en fil är angiven
  portrait: "",  // t.ex. "img/portrait.webp" – bilden visas när en fil är angiven

  // Introts klipp: starttid i sekunder och vilken produkt som visas (följer klippningen i media/intro.mp4).
  intro: [[0, "camera"], [0.708, "headphones"], [1.917, "shoes"], [3.708, "eyewear"], [5.958, "camera"]],

  projects: [
    { id: "headphones", name: "Headphones", category: "Product design", year: "2026", light: "#66788f",
      cover: "headphones-1", loop: "headphones",
      images: [["headphones-1", "Headphones, studio render", "wide"]],
      wireframe: "headphones-wireframe", text: [], tools: [] },
    { id: "camera", name: "Fujifilm X100F", category: "Product visualisation", year: "2026", light: "#6a5a9c",
      cover: "camera-front", loop: "camera", film: "camera-film",
      images: [["camera-angle", "Fujifilm X100F, three-quarter view", "half"], ["camera-side", "Fujifilm X100F, side view", "half"],
        ["camera-top", "Fujifilm X100F, top plate close-up", "wide"], ["camera-back", "Fujifilm X100F, rear view", "half"], ["camera-front", "Fujifilm X100F, front render", "half"]],
      text: [
        "The main focus of this Fujifilm X100F project was to create a photorealistic 3D product visualization, with particular attention to modeling, materials, lighting, and the small details of the camera.",
        "The camera was modeled in Blender, with a focus on recreating its distinctive design and realistic surface details. Substance 3D Designer and Substance 3D Sampler were used as part of my material and texturing workflow.",
        "I experimented with cinematic lighting, reflections, camera movement, and composition to create a realistic and visually engaging product presentation. The final animation was edited in After Effects, combining typography, transitions, and music."
      ], tools: ["Blender", "Substance 3D Designer", "Substance 3D Sampler", "After Effects"] },
    { id: "shoes", name: "Shoes", category: "Footwear design", year: "2026", light: "#12858a",
      cover: "shoes-angle", loop: "shoes",
      images: [["shoes-front", "Shoe, front view", "half"], ["shoes-side", "Shoe, side view", "half"],
        ["shoes-laces", "Shoe, lacing close-up", "wide"], ["shoes-float", "Shoe, floating render", "half"], ["shoes-angle", "Shoe, three-quarter view", "half"]],
      text: [], tools: [] },
    { id: "eyewear", name: "Eyewear", category: "Product design", year: "2026", light: "#8c7fd6",
      cover: "eyewear-full", loop: "eyewear",
      images: [["eyewear-temple", "Eyewear, temple close-up", "wide"], ["eyewear-full", "Eyewear, full view", "wide"]],
      text: [], tools: [] }
  ],

  about: [
    "Hello there! I'm Jonatan, a passionate 3D artist currently studying Visual Computer Graphics at Yrgo in Gothenburg. Before that, I studied Game Art at Futuregames and 3D Animation at University West.",
    "I have a strong interest in product visualization, animation, and creating both realistic and stylized 3D art. During my time at Futuregames, I also founded Nightheaven Games, an independent game development studio, which has given me valuable experience in creative problem-solving and bringing ideas to life.",
    "I enjoy combining artistic creativity with technology, exploring procedural workflows, photogrammetry, CAD modeling, and AI-assisted workflows. I'm skilled at integrating AI into my creative process to improve efficiency and explore new possibilities.",
    "I'm a driven, easy-going team player with a strong work ethic and a passion for learning. My previous experience in healthcare has also taught me the importance of communication, collaboration, and responsibility."
  ],
  tools: ["Blender", "Maya", "ZBrush", "Houdini", "Unreal Engine", "Unity", "Substance 3D Painter", "Substance 3D Designer", "Substance 3D Sampler", "RealityScan", "Fusion 360", "Photoshop", "After Effects"]
};
