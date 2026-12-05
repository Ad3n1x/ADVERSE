import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Activity, FileSearch, Globe2, Pause, Play, RotateCcw, ShieldCheck } from 'lucide-react';

type NodeGroup = 'scope' | 'signal' | 'monitor' | 'review';
type RiskNode = { id: string; name: string; group: NodeGroup; description: string; color: number; position: [number, number, number] };
type RiskLink = { source: string; target: string; label: string };
type SceneNode = { definition: RiskNode; group: THREE.Group; mesh: THREE.Mesh; halo: THREE.Mesh; label: THREE.Sprite };
type SceneLink = { object: THREE.Line; source: string; target: string; curve: THREE.QuadraticBezierCurve3; signals: THREE.Mesh[]; phase: number };

const nodes: RiskNode[] = [
  { id: 'domain', name: 'Authorized domain', group: 'scope', description: 'Start with a public domain you own or are explicitly authorized to assess. One-time assessment does not verify control.', color: 0xa4f1d0, position: [0, 0, 0] },
  { id: 'dns', name: 'Public DNS', group: 'signal', description: 'A, AAAA, MX and NS observations resolved at assessment time. Resolver failures and missing record types remain visible.', color: 0x72c6de, position: [-3.15, 1.1, 0.55] },
  { id: 'certificates', name: 'Certificate records', group: 'signal', description: 'Hostnames returned from public Certificate Transparency records. These records do not prove current ownership or exposure.', color: 0x72c6de, position: [3.05, 1.4, -0.45] },
  { id: 'threat', name: 'Threat reports', group: 'signal', description: 'Optional URLhaus reports when provider credentials are configured. A provider lead is not an independently confirmed incident.', color: 0x72c6de, position: [3.3, -1.35, 0.65] },
  { id: 'monitoring', name: 'Verified monitoring', group: 'monitor', description: 'Recurring checks stay paused until a DNS TXT or hosted-file challenge confirms the ability to change the domain.', color: 0xd8bd82, position: [-3.1, -1.5, -0.55] },
  { id: 'evidence', name: 'Source evidence', group: 'review', description: 'Keep observations connected to their provider, source record, retrieval time and coverage limitations.', color: 0xb8a5ff, position: [0, 2.9, -0.7] },
  { id: 'decision', name: 'Human decision', group: 'review', description: 'Review the original evidence and decide on defensive action. ADVERSE does not silently change external systems.', color: 0xb8a5ff, position: [0, -2.95, 0.65] },
];

const links: RiskLink[] = [
  { source: 'domain', target: 'dns', label: 'public lookup' },
  { source: 'domain', target: 'certificates', label: 'public records' },
  { source: 'domain', target: 'threat', label: 'optional provider' },
  { source: 'domain', target: 'monitoring', label: 'control check' },
  { source: 'dns', target: 'evidence', label: 'timestamped result' },
  { source: 'certificates', target: 'evidence', label: 'provider record' },
  { source: 'threat', target: 'evidence', label: 'reported lead' },
  { source: 'monitoring', target: 'evidence', label: 'observations' },
  { source: 'evidence', target: 'decision', label: 'human review' },
];

const planetVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const planetFragmentShader = `
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  varying vec2 vUv;
  float gridLine(float value, float scale, float width) {
    float edge = min(fract(value * scale), 1.0 - fract(value * scale));
    return 1.0 - smoothstep(0.0, width, edge);
  }
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDirection = normalize(vViewPosition);
    float fresnel = pow(1.0 - max(dot(normal, viewDirection), 0.0), 2.35);
    float warp = sin(vUv.x * 17.0 + sin(vUv.y * 11.0) * 1.6 + uTime * 0.08)
      * cos(vUv.y * 19.0 - vUv.x * 5.0 - uTime * 0.055);
    float land = smoothstep(-0.12, 0.48, warp + sin(vUv.x * 7.0 + vUv.y * 9.0) * 0.17);
    float longitude = gridLine(vUv.x, 34.0, 0.035);
    float latitude = gridLine(vUv.y, 20.0, 0.035);
    float grid = max(longitude * 0.38, latitude * 0.30);
    vec3 ocean = mix(vec3(0.008, 0.034, 0.043), vec3(0.012, 0.12, 0.11), clamp(vUv.y + warp * 0.16, 0.0, 1.0));
    vec3 landColor = mix(vec3(0.025, 0.16, 0.105), vec3(0.075, 0.39, 0.22), clamp(land * 0.7 + warp * 0.12, 0.0, 1.0));
    vec3 color = mix(ocean, landColor, land * 0.84);
    color += grid * vec3(0.10, 0.47, 0.39);
    color += fresnel * vec3(0.09, 0.72, 0.64);
    float cityGlow = pow(max(0.0, sin(vUv.x * 92.0 + sin(vUv.y * 39.0) * 5.0) * cos(vUv.y * 70.0)), 18.0);
    color += cityGlow * vec3(0.25, 0.82, 0.69) * (1.0 - vUv.y * 0.65);
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function makeLabel(text: string, color: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 112;
  const context = canvas.getContext('2d');
  if (context) {
    context.fillStyle = 'rgba(5, 16, 17, .91)';
    context.strokeStyle = '#' + color.toString(16).padStart(6, '0');
    context.lineWidth = 3;
    context.beginPath();
    context.roundRect(5, 5, 502, 102, 24);
    context.fill();
    context.stroke();
    context.fillStyle = '#e5f4ed';
    context.font = '600 29px ui-monospace, monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text.toUpperCase(), 256, 56, 470);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false, toneMapped: false }));
  sprite.scale.set(2.1, 0.46, 1);
  return sprite;
}

function makeAtmosphere() {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `varying vec3 vNormal; varying vec3 vView; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); vNormal=normalize(normalMatrix*normal); vView=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vNormal; varying vec3 vView; void main(){ float f=pow(1.0-max(dot(normalize(vNormal),normalize(vView)),0.0),2.8); gl_FragColor=vec4(0.12,0.88,0.70,f*0.55); }`,
  });
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse(object => {
    const renderable = object as THREE.Mesh;
    renderable.geometry?.dispose?.();
    const material = renderable.material;
    if (Array.isArray(material)) material.forEach(item => { (item as THREE.SpriteMaterial).map?.dispose?.(); item.dispose(); });
    else if (material) { (material as THREE.SpriteMaterial).map?.dispose?.(); material.dispose(); }
  });
}

export default function DigitalRiskScene3D({ activeNodeId }: { activeNodeId?: string } = {}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const resetSceneRef = useRef<() => void>(() => undefined);
  const selectedMeshes = useRef<Map<string, SceneNode>>(new Map());
  const selectedIdRef = useRef('domain');
  const sceneLinks = useRef<SceneLink[]>([]);
  const reducedRef = useRef(false);
  const rotationRef = useRef(true);
  const [selectedId, setSelectedId] = useState('domain');
  const [reduced, setReduced] = useState(false);
  const [rotation, setRotation] = useState(true);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  const selected = nodes.find(node => node.id === selectedId) || nodes[0];
  const accessibleNodes = useMemo(() => nodes, []);

  useEffect(() => { setWebgl(hasWebGL()); }, []);
  useEffect(() => {
    if (activeNodeId && nodes.some(node => node.id === activeNodeId)) setSelectedId(activeNodeId);
  }, [activeNodeId]);

  useEffect(() => {
    if (webgl !== true) return;
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: window.devicePixelRatio <= 1.5, powerPreference: 'low-power' });
    } catch {
      setWebgl(false);
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(39, 1, 0.1, 100);
    camera.position.set(0, 0, 11.3);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.45));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x9de9d0, 1.0));
    const keyLight = new THREE.PointLight(0x67ecc1, 46, 24);
    keyLight.position.set(-4.5, 4.8, 6);
    scene.add(keyLight);
    const blueLight = new THREE.PointLight(0x4c9dd0, 26, 24);
    blueLight.position.set(4, -3.5, -4);
    scene.add(blueLight);
    const rimLight = new THREE.PointLight(0x4fffe0, 20, 18);
    rimLight.position.set(0, -1, 6);
    scene.add(rimLight);

    const world = new THREE.Group();
    scene.add(world);

    const starPositions = new Float32Array(900 * 3);
    for (let i = 0; i < starPositions.length; i += 3) {
      starPositions[i] = (Math.random() - .5) * 23;
      starPositions[i + 1] = (Math.random() - .5) * 13;
      starPositions[i + 2] = -3 - Math.random() * 12;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0x9acbb2, size: .022, transparent: true, opacity: .68, sizeAttenuation: true }));
    scene.add(stars);

    const dustPositions = new Float32Array(180 * 3);
    for (let i = 0; i < dustPositions.length; i += 3) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 2.2 + Math.random() * 2.4;
      dustPositions[i] = Math.cos(angle) * radius;
      dustPositions[i + 1] = (Math.random() - .5) * 5.5;
      dustPositions[i + 2] = Math.sin(angle) * radius * .7;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.Float32BufferAttribute(dustPositions, 3));
    world.add(new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: 0x67dfbd, size: .026, transparent: true, opacity: .5 })));

    const globe = new THREE.Group();
    world.add(globe);
    const planet = new THREE.Mesh(new THREE.SphereGeometry(1.38, 72, 56), new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: planetVertexShader,
      fragmentShader: planetFragmentShader,
    }));
    globe.add(planet);
    const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.49, 64, 48), makeAtmosphere());
    globe.add(atmosphere);
    const wireShell = new THREE.Mesh(new THREE.SphereGeometry(1.405, 36, 24), new THREE.MeshBasicMaterial({ color: 0x6cf3d0, wireframe: true, transparent: true, opacity: .095 }));
    globe.add(wireShell);
    const equator = new THREE.Mesh(new THREE.TorusGeometry(1.78, .012, 8, 160), new THREE.MeshBasicMaterial({ color: 0x7cebd0, transparent: true, opacity: .54 }));
    equator.rotation.x = Math.PI / 2.1;
    globe.add(equator);
    const meridian = new THREE.Mesh(new THREE.TorusGeometry(1.92, .007, 6, 160), new THREE.MeshBasicMaterial({ color: 0x65aede, transparent: true, opacity: .28 }));
    meridian.rotation.y = Math.PI / 2.6;
    meridian.rotation.x = Math.PI / 4;
    globe.add(meridian);
    const pulseRing = new THREE.Mesh(new THREE.TorusGeometry(1.58, .022, 8, 140), new THREE.MeshBasicMaterial({ color: 0xa4f1d0, transparent: true, opacity: .18 }));
    pulseRing.rotation.x = Math.PI / 2.45;
    globe.add(pulseRing);

    const nodeMap = new Map(nodes.map(node => [node.id, node]));
    const sceneNodes = new Map<string, SceneNode>();
    for (const definition of nodes) {
      const position = new THREE.Vector3(...definition.position);
      const nodeGroup = new THREE.Group();
      nodeGroup.position.copy(position);
      world.add(nodeGroup);
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(definition.id === 'domain' ? .22 : .15, 24, 18), new THREE.MeshStandardMaterial({ color: definition.color, emissive: definition.color, emissiveIntensity: definition.id === 'domain' ? 1.0 : .62, metalness: .3, roughness: .2 }));
      mesh.userData.nodeId = definition.id;
      nodeGroup.add(mesh);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(definition.id === 'domain' ? .34 : .25, .012, 7, 56), new THREE.MeshBasicMaterial({ color: definition.color, transparent: true, opacity: .54 }));
      halo.rotation.x = Math.PI / 2.8;
      nodeGroup.add(halo);
      const label = makeLabel(definition.name, definition.color);
      label.position.set(0, definition.id === 'domain' ? .58 : .40, 0);
      nodeGroup.add(label);
      sceneNodes.set(definition.id, { definition, group: nodeGroup, mesh, halo, label });
    }

    const lineObjects: SceneLink[] = [];
    for (const link of links) {
      const source = nodeMap.get(link.source);
      const target = nodeMap.get(link.target);
      if (!source || !target) continue;
      const sourceVector = new THREE.Vector3(...source.position);
      const targetVector = new THREE.Vector3(...target.position);
      const start = sourceVector.length() < 1 ? targetVector.clone().negate().normalize().multiplyScalar(1.52) : sourceVector.clone().multiplyScalar(.93);
      const end = targetVector.clone().multiplyScalar(.9);
      const midpoint = start.clone().add(end).multiplyScalar(.5);
      const tangent = new THREE.Vector3(-end.y, end.x, .4).normalize().multiplyScalar(.3);
      midpoint.add(tangent);
      const curve = new THREE.QuadraticBezierCurve3(start, midpoint, end);
      const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(48));
      const lineMaterial = new THREE.LineBasicMaterial({ color: 0x5ec7b1, transparent: true, opacity: .23 });
      const object = new THREE.Line(geometry, lineMaterial);
      world.add(object);
      const signalMaterial = new THREE.MeshBasicMaterial({ color: 0xafffe0, transparent: true, opacity: .9 });
      const signals = [0, 1].map(() => {
        const signal = new THREE.Mesh(new THREE.SphereGeometry(.035, 10, 8), signalMaterial.clone());
        world.add(signal);
        return signal;
      });
      lineObjects.push({ object, source: link.source, target: link.target, curve, signals, phase: Math.random() });
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = .055;
    controls.enablePan = false;
    controls.minDistance = 7.6;
    controls.maxDistance = 14.5;
    controls.rotateSpeed = .56;
    controls.zoomSpeed = .72;
    controls.target.set(0, 0, 0);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerStart: { x: number; y: number } | null = null;
    const onPointerDown = (event: PointerEvent) => { pointerStart = { x: event.clientX, y: event.clientY }; };
    const onClick = (event: MouseEvent) => {
      if (pointerStart && Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) { pointerStart = null; return; }
      pointerStart = null;
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects([...sceneNodes.values()].map(item => item.mesh), false)[0];
      if (hit?.object.userData.nodeId) setSelectedId(String(hit.object.userData.nodeId));
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('click', onClick);

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize);
    observer?.observe(host);
    window.addEventListener('resize', resize, { passive: true });
    resize();

    let frame = 0;
    let elapsed = 0;
    let previousTime = 0;
    const animate = (now: number) => {
      frame = window.requestAnimationFrame(animate);
      const delta = Math.min(.05, (now - previousTime) / 1000 || 0);
      previousTime = now;
      elapsed += delta;
      if (rotationRef.current && !reducedRef.current) {
        world.rotation.y += delta * .075;
        globe.rotation.y += delta * .055;
        globe.rotation.x = Math.sin(elapsed * .12) * .035;
      }
      (planet.material as THREE.ShaderMaterial).uniforms.uTime.value = elapsed;
      pulseRing.scale.setScalar(1 + Math.sin(elapsed * 1.15) * .012);
      for (const [index, node] of [...sceneNodes.values()].entries()) {
        if (node.definition.id === 'domain') continue;
        node.group.position.y = node.definition.position[1] + Math.sin(elapsed * .72 + index * 1.4) * .045;
      }
      for (const link of lineObjects) {
        const active = link.source === selectedIdRef.current || link.target === selectedIdRef.current;
        (link.object.material as THREE.LineBasicMaterial).opacity = active ? .72 : .23;
        link.signals.forEach((signal, index) => {
          const progress = (elapsed * .105 + link.phase + index * .5) % 1;
          signal.position.copy(link.curve.getPointAt(progress));
          signal.visible = !reducedRef.current || index === 0;
          (signal.material as THREE.MeshBasicMaterial).opacity = active ? .96 : .58;
        });
      }
      const selectedNode = sceneNodes.get(selectedIdRef.current);
      if (selectedNode) selectedNode.halo.scale.setScalar(1 + Math.sin(elapsed * 2.0) * .055);
      controls.update();
      renderer.render(scene, camera);
    };
    frame = window.requestAnimationFrame(animate);

    resetSceneRef.current = () => {
      controls.reset();
      camera.position.set(0, 0, 11.3);
      controls.target.set(0, 0, 0);
      controls.update();
      world.rotation.set(0, 0, 0);
      globe.rotation.set(0, 0, 0);
      setSelectedId('domain');
    };
    selectedMeshes.current = sceneNodes;
    sceneLinks.current = lineObjects;

    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('click', onClick);
      controls.dispose();
      disposeScene(scene);
      renderer.dispose();
      renderer.domElement.remove();
      selectedMeshes.current = new Map();
      sceneLinks.current = [];
      resetSceneRef.current = () => undefined;
    };
  }, [webgl]);

  useEffect(() => { rotationRef.current = rotation; }, [rotation]);
  useEffect(() => { reducedRef.current = reduced; }, [reduced]);
  useEffect(() => { selectedIdRef.current = selectedId; }, [selectedId]);
  useEffect(() => {
    for (const [id, item] of selectedMeshes.current) {
      const active = id === selectedId;
      item.mesh.scale.setScalar(active ? 1.45 : 1);
      (item.mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = active ? 1.1 : (id === 'domain' ? 1.0 : .62);
      (item.halo.material as THREE.MeshBasicMaterial).opacity = active ? .92 : .54;
    }
  }, [selectedId, webgl]);
  useEffect(() => {
    const included = new Set(reduced ? ['domain', 'dns', 'certificates', 'evidence', 'decision'] : nodes.map(node => node.id));
    for (const [id, item] of selectedMeshes.current) {
      const visible = included.has(id);
      item.group.visible = visible;
    }
    for (const link of sceneLinks.current) {
      const visible = included.has(link.source) && included.has(link.target);
      link.object.visible = visible;
      link.signals.forEach((signal, index) => { signal.visible = visible && (!reduced || index === 0); });
    }
  }, [reduced, webgl]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const lowMemory = ((navigator as Navigator & { deviceMemory?: number }).deviceMemory || 8) <= 4;
      const simplify = media.matches || window.innerWidth < 700 || lowMemory;
      setReduced(simplify);
      setRotation(!media.matches && window.innerWidth >= 700 && !lowMemory);
    };
    update();
    media.addEventListener?.('change', update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      media.removeEventListener?.('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const resetView = useCallback(() => resetSceneRef.current(), []);

  return <div className="digital-risk-scene-shell">
    <div className="digital-risk-scene-toolbar"><span><i/> INTERACTIVE DIGITAL FOOTPRINT</span><span>ILLUSTRATIVE · NOT A LIVE SCAN</span></div>
    <div className="digital-risk-scene" ref={hostRef} role="region" aria-label="Interactive 3D digital domain with public DNS, certificate, threat and review signals">
      <div className="digital-risk-scene-grid" aria-hidden="true"/>
      <div className="digital-risk-scene-orbit" aria-hidden="true"/>
      {webgl === false && <div className="digital-risk-scene-fallback"><div className="fallback-core"><Globe2 size={28}/><span>AUTHORIZED DOMAIN</span></div><div className="fallback-links"><span>DNS</span><span>Certificate records</span><span>Optional threat reports</span><span>Verified monitoring</span><span>Evidence review</span></div></div>}
      {webgl === null && <div className="digital-risk-scene-loading" role="status">Preparing 3D scene…</div>}
      <div className="digital-risk-scene-key" aria-hidden="true"><span><i className="scope"/> DOMAIN</span><span><i className="signal"/> PUBLIC SIGNALS</span><span><i className="review"/> HUMAN REVIEW</span></div>
    </div>
    {webgl && <div className="digital-risk-scene-controls" role="group" aria-label="3D model controls">
      <button type="button" onClick={() => setRotation(value => !value)} aria-pressed={rotation} aria-label={rotation ? 'Pause model rotation' : 'Resume model rotation'}>{rotation ? <Pause size={13}/> : <Play size={13}/>} {rotation ? 'Pause motion' : 'Resume motion'}</button>
      <button type="button" onClick={resetView}><RotateCcw size={13}/> Reset view</button>
      <button type="button" onClick={() => setReduced(value => !value)} aria-pressed={reduced}><Activity size={13}/> {reduced ? 'Simplified view' : 'Full view'}</button>
    </div>}
    <div className="digital-risk-scene-inspector" aria-live="polite">
      <span className="digital-risk-inspector-icon">{selected.group === 'scope' ? <Globe2 size={15}/> : selected.group === 'signal' ? <Activity size={15}/> : selected.group === 'monitor' ? <ShieldCheck size={15}/> : <FileSearch size={15}/>}</span>
      <div><span>SELECTED NODE · {selected.group.replace('-', ' ').toUpperCase()}</span><strong>{selected.name}</strong><p>{selected.description}</p></div>
    </div>
    <details className="digital-risk-scene-list"><summary>Explore the model as an accessible list</summary><div>{accessibleNodes.map(node => <button type="button" key={node.id} aria-pressed={node.id === selectedId} onClick={() => setSelectedId(node.id)}><span>{node.name}</span><small>{node.description}</small></button>)}</div></details>
  </div>;
}
