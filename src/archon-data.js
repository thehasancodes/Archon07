// LEGACY COPY — the running app loads public/data.js. Edit public/data.js instead.
window.U04 = {
  members: [
    { id:'jun', name:'Junevenson', ini:'JN', color:'#ff4f12', role:'Creative Frontend / 3D',
      bio:'Turns interfaces into experiences. WebGL, motion and design systems that hold up at scale.',
      stack:['React','Three.js','GSAP','TypeScript','Figma'],
      levels:[['Frontend',95],['Motion & 3D',90],['UI Design',80]] },
    { id:'meh', name:'Mehedi', ini:'MH', color:'#3d7bff', role:'Full-Stack Lead',
      bio:'Owns the architecture end to end. Turns rough ideas into shipped products and keeps the team in sync.',
      stack:['Next.js','Node.js','PostgreSQL','GraphQL','TypeScript'],
      levels:[['Full-stack',93],['Architecture',88],['Product',82]] },
    { id:'kap', name:'Kapil', ini:'KP', color:'#18b67a', role:'Backend & Cloud',
      bio:'Builds the part nobody sees and everybody relies on: APIs, pipelines and infrastructure that stays up.',
      stack:['Go','Docker','Kubernetes','AWS','Redis'],
      levels:[['Backend',94],['DevOps',90],['Security',78]] },
    { id:'sou', name:'Sourav', ini:'SR', color:'#c9a400', role:'Mobile & AI',
      bio:'Ships native-feeling apps and puts machine learning to work where it actually helps users.',
      stack:['Flutter','Python','PyTorch','Firebase','Swift'],
      levels:[['Mobile',92],['Machine learning',86],['Data',80]] }
  ],
  // skill: [name, category, member ids]
  skills: [
    ['React','Frontend',['jun','meh']],['Three.js','Frontend',['jun']],['GSAP','Frontend',['jun']],['TypeScript','Language',['jun','meh']],
    ['Figma','Design',['jun']],['Tailwind','Frontend',['jun','meh']],['WebGL','Frontend',['jun']],
    ['Next.js','Frontend',['meh','jun']],['Node.js','Backend',['meh','kap']],['PostgreSQL','Data',['meh','kap']],['GraphQL','Backend',['meh']],
    ['Prisma','Data',['meh']],['Vercel','Cloud',['meh']],
    ['Go','Language',['kap']],['Docker','Cloud',['kap','meh']],['Kubernetes','Cloud',['kap']],['AWS','Cloud',['kap']],['Redis','Data',['kap']],
    ['Terraform','Cloud',['kap']],['Rust','Language',['kap']],['CI/CD','Cloud',['kap','meh']],
    ['Flutter','Mobile',['sou']],['Python','Language',['sou','kap']],['PyTorch','AI',['sou']],['Firebase','Backend',['sou']],['Swift','Mobile',['sou']],
    ['OpenAI API','AI',['sou','meh']],['React Native','Mobile',['sou','jun']]
  ],
  projects: [
    { t:'Pulse Analytics', cat:'WEB', yr:'2026', who:['meh','kap'], d:'Real-time analytics dashboard that streams millions of events into readable live charts.', stack:['Next.js','Go','Redis','PostgreSQL'], m:[['EVENTS / SEC','120K'],['P95 LATENCY','38MS']], art:'bars' },
    { t:'Orbit Commerce', cat:'WEB', yr:'2026', who:['jun','meh'], d:'Headless storefront with a 3D product viewer, so shoppers can spin items before they buy.', stack:['React','Three.js','GraphQL','Vercel'], m:[['CONVERSION','+24%'],['LIGHTHOUSE','98']], art:'orbit' },
    { t:'Medi Track', cat:'MOBILE', yr:'2025', who:['sou','kap'], d:'Cross-platform app for clinics to manage appointments, reminders and patient queues.', stack:['Flutter','Firebase','Go'], m:[['DAILY USERS','8.4K'],['RATING','4.8']], art:'wave' },
    { t:'Sentinel Ops', cat:'INFRA', yr:'2025', who:['kap'], d:'Self-healing Kubernetes platform with automated rollbacks and cost alerts.', stack:['Kubernetes','Terraform','AWS'], m:[['UPTIME','99.98%'],['CLOUD COST','-31%']], art:'grid' },
    { t:'Lingo Lens', cat:'AI', yr:'2026', who:['sou','jun'], d:'Point the camera at any sign and get an instant translation laid over the scene.', stack:['PyTorch','Swift','OpenAI API'], m:[['LANGUAGES','42'],['ON-DEVICE','YES']], art:'scan' },
    { t:'Studio Kit', cat:'WEB', yr:'2025', who:['jun','meh','kap','sou'], d:'Our open-source design system: components, motion presets and docs in one package.', stack:['TypeScript','React','Storybook'], m:[['COMPONENTS','64'],['GITHUB STARS','1.2K']], art:'dots' }
  ]
};
