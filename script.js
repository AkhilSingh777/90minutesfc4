/* =============================================
   90 Minutes FC — script.js
   Native smooth scroll + IntersectionObserver + Swiper + Formspree + Three.js
   ============================================= */

/* ── NAV ── */
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('sc', window.scrollY > 50);
}, { passive: true });

/* ── HAMBURGER ── */
const hbg = document.getElementById('hbg');
const mob = document.getElementById('mob');
hbg.addEventListener('click', () => {
  mob.classList.toggle('open');
  hbg.classList.toggle('open');
});
function closeMob() {
  mob.classList.remove('open');
  hbg.classList.remove('open');
}

/* ── SMOOTH ANCHOR SCROLL ── */
function smoothScrollTo(id) {
  const target = document.querySelector(id);
  if (!target) return;
  const offset = target.getBoundingClientRect().top + window.scrollY - 64;
  window.scrollTo({ top: offset, behavior: 'smooth' });
}
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    closeMob();
    smoothScrollTo(link.getAttribute('href'));
  });
});
document.querySelectorAll('[data-target]').forEach(btn => {
  btn.addEventListener('click', () => {
    closeMob();
    smoothScrollTo(btn.dataset.target);
  });
});

/* ── ACTIVE NAV LINK ── */
const navLinks = document.querySelectorAll('.n-links a');
window.addEventListener('scroll', () => {
  let current = 'hero';
  document.querySelectorAll('section[id]').forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 130) current = sec.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + current);
  });
}, { passive: true });

/* ── SCROLL REVEAL ── */
const revObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('on');
      revObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.reveal, .reveal-l, .reveal-r').forEach(el => revObs.observe(el));

/* ── STATS COUNT UP ── */
const statObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = parseInt(el.dataset.t);
    const suffix = el.dataset.s || '';
    let cur = 0;
    const step = target / (1400 / 16);
    const timer = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = (target > 100 ? Math.round(cur).toLocaleString() : Math.round(cur)) + suffix;
      if (cur >= target) clearInterval(timer);
    }, 16);
    statObs.unobserve(el);
  });
}, { threshold: 0.5 });
document.querySelectorAll('.st-n').forEach(el => statObs.observe(el));

/* ── SWIPER TESTIMONIALS ── */
new Swiper('.testi-swiper', {
  loop: true,
  autoplay: { delay: 5500, disableOnInteraction: false },
  speed: 650,
  effect: 'fade',
  fadeEffect: { crossFade: true },
  pagination: { el: '.testi-pagination', clickable: true },
  navigation: { nextEl: '.testi-next', prevEl: '.testi-prev' },
});

/* ── FORMSPREE CONTACT FORM ── */
const ctForm = document.getElementById('ct-form');
const cfBtn  = document.getElementById('cf-btn');
const cfMsg  = document.getElementById('cf-msg');
if (ctForm) {
  ctForm.addEventListener('submit', async e => {
    e.preventDefault();
    cfBtn.textContent = 'Sending…';
    cfBtn.disabled = true;
    cfMsg.style.display = 'none';
    try {
      const res = await fetch(ctForm.action, {
        method: 'POST',
        body: new FormData(ctForm),
        headers: { Accept: 'application/json' }
      });
      if (res.ok) {
        cfMsg.textContent = '✓ Enquiry sent! We\'ll be in touch soon.';
        cfMsg.className = 'cf-msg success';
        cfMsg.style.display = 'block';
        ctForm.reset();
      } else throw new Error();
    } catch {
      cfMsg.textContent = '✕ Something went wrong. Please call us directly.';
      cfMsg.className = 'cf-msg error';
      cfMsg.style.display = 'block';
    }
    cfBtn.textContent = 'Submit enquiry';
    cfBtn.disabled = false;
  });
}

/* ── 3D FOOTBALL ── */
(function () {
  const canvas = document.getElementById('hc');
  if (!canvas || typeof THREE === 'undefined') return;
  const hero = document.querySelector('.hero');
  let W = hero.offsetWidth, H = hero.offsetHeight;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(46, W / H, 0.1, 100);
  camera.position.set(0, 0, 13);

  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(3, 72, 72),
    new THREE.MeshPhongMaterial({ color: 0x0d0d0d, shininess: 15, specular: 0x222222 })
  );
  ball.position.set(3.6, 0, 0);
  scene.add(ball);

  const phi = (1 + Math.sqrt(5)) / 2;
  const rawIco = [
    [0,1,phi],[0,-1,phi],[0,1,-phi],[0,-1,-phi],
    [1,phi,0],[-1,phi,0],[1,-phi,0],[-1,-phi,0],
    [phi,0,1],[phi,0,-1],[-phi,0,1],[-phi,0,-1]
  ];
  const nrm = v => { const l = Math.hypot(...v); return v.map(x => x/l); };
  const mid = (a,b) => nrm([(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]);

  let centers = rawIco.map(nrm);
  const extras = [];
  for (let i = 0; i < centers.length; i++)
    for (let j = i+1; j < centers.length; j++)
      if (Math.hypot(...centers[i].map((v,k) => v-centers[j][k])) < 1.08)
        extras.push(mid(centers[i], centers[j]));
  centers = [...centers, ...extras];

  const pGroup = new THREE.Group();
  ball.add(pGroup);
  centers.forEach((c, i) => {
    const isPent = i < 12, isWhite = !isPent && i%2===0;
    const sides = isPent ? 5 : 6, size = isPent ? 0.85 : 0.72;
    const pts = Array.from({length: sides+1}, (_,s) => {
      const a = (s/sides)*Math.PI*2 + (isPent ? Math.PI/10 : 0);
      return new THREE.Vector2(Math.cos(a)*size, Math.sin(a)*size);
    });
    const mesh = new THREE.Mesh(
      new THREE.ShapeGeometry(new THREE.Shape(pts)),
      new THREE.MeshPhongMaterial({ color: isWhite?0xf0f0f0:0x0d0d0d, shininess: isWhite?140:10, specular: isWhite?0xaaaaaa:0x111111 })
    );
    mesh.position.set(c[0]*3.06, c[1]*3.06, c[2]*3.06);
    mesh.lookAt(0,0,0); mesh.rotateX(Math.PI);
    pGroup.add(mesh);
  });

  const lm = new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0.025});
  const cpts = Array.from({length:81},(_,i)=>new THREE.Vector3(Math.cos(i/80*Math.PI*2)*6,Math.sin(i/80*Math.PI*2)*6,-5));
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(cpts),lm));
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-16,-5.5,-5),new THREE.Vector3(16,-5.5,-5),new THREE.Vector3(16,5.5,-5),new THREE.Vector3(-16,5.5,-5),new THREE.Vector3(-16,-5.5,-5)
  ]),lm));
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,-5.5,-5),new THREE.Vector3(0,5.5,-5)]),lm));

  const pCount=480,pPos=new Float32Array(pCount*3),pCol=new Float32Array(pCount*3);
  const pal=[[0.96,0.77,0.09],[1,0.87,0.3],[0.7,0.55,0.02],[0.4,0.3,0.01]];
  for(let i=0;i<pCount;i++){
    pPos[i*3]=(Math.random()-.5)*55;pPos[i*3+1]=(Math.random()-.5)*32;pPos[i*3+2]=(Math.random()-.5)*18-4;
    const c=pal[i%4];pCol[i*3]=c[0];pCol[i*3+1]=c[1];pCol[i*3+2]=c[2];
  }
  const pGeo=new THREE.BufferGeometry();
  pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
  pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
  scene.add(new THREE.Points(pGeo,new THREE.PointsMaterial({size:.07,vertexColors:true,transparent:true,opacity:.5})));

  [[0xffffff,2.8,[-5,10,8]],[0xFFD000,0.7,[10,-2,5]],[0xffffff,0.4,[0,-6,-10]]].forEach(([c,i,p])=>{
    const l=new THREE.DirectionalLight(c,i);l.position.set(...p);scene.add(l);
  });
  scene.add(new THREE.AmbientLight(0x151515,3.5));
  const yPt=new THREE.PointLight(0xFFCC00,0.9,14);yPt.position.set(5,4,6);scene.add(yPt);

  let mx=0,my=0,tmx=0,tmy=0;
  document.addEventListener('mousemove',e=>{mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2;});
  window.addEventListener('resize',()=>{
    W=hero.offsetWidth;H=hero.offsetHeight;
    renderer.setSize(W,H);camera.aspect=W/H;camera.updateProjectionMatrix();
  });

  let t=0;
  (function loop(){
    requestAnimationFrame(loop);t+=0.004;
    tmx+=(mx-tmx)*.035;tmy+=(my-tmy)*.035;
    ball.rotation.y=t;ball.rotation.x=tmy*.4;ball.rotation.z=tmx*.2;
    renderer.render(scene,camera);
  })();
})();
