import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Activity, FileSearch, Globe2, Pause, Play, RotateCcw, ShieldCheck } from 'lucide-react';

type RiskNode = { id: string; name: string; group: 'scope' | 'signal' | 'monitor' | 'review'; description: string; color: number; position: [number, number, number] };
type RiskLink = { source: string; target: string; label: string };
type SceneNode = { definition: RiskNode; mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>; halo: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>; label: THREE.Sprite };
type SceneLink = { object: THREE.Line; source: string; target: string };

const nodes: RiskNode[] = [
  { id: 'domain', name: 'Authorized domain', group: 'scope', description: 'Start with a public domain you own or are explicitly authorized to assess. One-time assessment does not verify control.', color: 0xa4f1d0, position: [0, 0, 0] },
  { id: 'dns', name: 'Public DNS', group: 'signal', description: 'A, AAAA, MX and NS observations resolved at assessment time. Resolver failures and missing record types remain visible.', color: 0x72c6de, position: [-3.2, 1.45, 0.5] },
  { id: 'certificates', name: 'Certificate records', group: 'signal', description: 'Hostnames returned from public Certificate Transparency records. These records do not prove current ownership or exposure.', color: 0x72c6de, position: [3.0, 1.75, -0.35] },
  { id: 'threat', name: 'Threat reports', group: 'signal', description: 'Optional URLhaus reports when provider credentials are configured. A provider lead is not an independently confirmed incident.', color: 0x72c6de, position: [3.45, -1.3, 0.85] },
  { id: 'monitoring', name: 'Verified monitoring', group: 'monitor', description: 'Recurring checks stay paused until a DNS TXT or hosted-file challenge confirms the ability to change the domain.', color: 0xd8bd82, position: [-3.15, -1.55, -0.55] },
  { id: 'evidence', name: 'Source evidence', group: 'review', description: 'Keep observations connected to their provider, source record, retrieval time and coverage limitations.', color: 0xb8a5ff, position: [0, 2.85, -0.7] },
  { id: 'decision', name: 'Human decision', group: 'review', description: 'Review the original evidence and decide on defensive action. ADVERSE does not silently change external systems.', color: 0xb8a5ff, position: [0, -2.9, 0.65] },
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
    context.fillStyle = 'rgba(5, 16, 17, .88)';
    context.strokeStyle = '#' + color.toString(16).padStart(6, '0');
    context.lineWidth = 3;
    context.beginPath();
    context.roundRect(5, 5, 502, 102, 24);
    context.fill();
    context.stroke();
    context.fillStyle = '#e5f4ed';
    context.font = '600 31px ui-monospace, monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(text.toUpperCase(), 256, 56, 470);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.scale.set(2.05, 0.45, 1);
  return sprite;
}

function disposeScene(scene: THREE.Scene) {
  scene.traverse(object => {
    const mesh = object as THREE.Mesh;
    mesh.geometry?.dispose?.();
    const material = mesh.material;
    if (Array.isArray(material)) material.forEach(item => { (item as THREE.SpriteMaterial).map?.dispose?.(); item.dispose(); });
    else if (material) { (material as THREE.SpriteMaterial).map?.dispose?.(); material.dispose(); }
  });
}

export default function DigitalRiskScene3D() {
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
    const camera = new THREE.PerspectiveCamera(37, 1, 0.1, 100);
    camera.position.set(0, 0, 10.8);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xc4f7df, 1.45));
    const keyLight = new THREE.PointLight(0x8df0c1, 34, 22);
    keyLight.position.set(-4, 4, 6);
    scene.add(keyLight);
    const blueLight = new THREE.PointLight(0x72c6de, 19, 20);
    blueLight.position.set(4, -3, -4);
    scene.add(blueLight);

    const network = new THREE.Group();
    scene.add(network);
    const starPositions = new Float32Array(450);
    for (let i = 0; i < starPositions.length; i += 3) {
      starPositions[i] = (Math.random() - .5) * 19;
      starPositions[i + 1] = (Math.random() - .5) * 11;
      starPositions[i + 2] = -2 - Math.random() * 8;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color: 0x9acbb2, size: .018, transparent: true, opacity: .6 }));
    scene.add(stars);

    const coreGeometry = new THREE.SphereGeometry(.69, 36, 28);
    const core = new THREE.Mesh(coreGeometry, new THREE.MeshStandardMaterial({ color: 0x193d31, emissive: 0x27724d, emissiveIntensity: .8, metalness: .34, roughness: .28 }));
    network.add(core);
    const innerCore = new THREE.Mesh(new THREE.SphereGeometry(.49, 28, 22), new THREE.MeshBasicMaterial({ color: 0x75deb0, transparent: true, opacity: .13, wireframe: true }));
    network.add(innerCore);
    const coreRing = new THREE.Mesh(new THREE.TorusGeometry(.92, .012, 8, 110), new THREE.MeshBasicMaterial({ color: 0x74d5a7, transparent: true, opacity: .42 }));
    coreRing.rotation.x = Math.PI / 2.5;
    network.add(coreRing);

    const nodeMap = new Map(nodes.map(node => [node.id, node]));
    const sceneNodes = new Map<string, SceneNode>();
    for (const definition of nodes) {
      const position = new THREE.Vector3(...definition.position);
      const nodeGeometry = new THREE.SphereGeometry(definition.id === 'domain' ? .27 : .18, 24, 18);
      const material = new THREE.MeshStandardMaterial({ color: definition.color, emissive: definition.color, emissiveIntensity: definition.id === 'domain' ? .8 : .48, metalness: .22, roughness: .25 });
      const mesh = new THREE.Mesh(nodeGeometry, material);
      mesh.position.copy(position);
      mesh.userData.nodeId = definition.id;
      network.add(mesh);
      const halo = new THREE.Mesh(new THREE.TorusGeometry(definition.id === 'domain' ? .41 : .29, .009, 6, 48), new THREE.MeshBasicMaterial({ color: definition.color, transparent: true, opacity: .42 }));
      halo.position.copy(position);
      halo.rotation.x = Math.PI / 3;
      network.add(halo);
      const label = makeLabel(definition.name, definition.color);
      label.position.copy(position).add(new THREE.Vector3(0, definition.id === 'domain' ? .63 : .42, 0));
      network.add(label);
      sceneNodes.set(definition.id, { definition, mesh, halo, label });
    }

    const lineObjects: SceneLink[] = [];
    for (const link of links) {
      const source = nodeMap.get(link.source);
      const target = nodeMap.get(link.target);
      if (!source || !target) continue;
      const start = new THREE.Vector3(...source.position);
      const end = new THREE.Vector3(...target.position);
      const midpoint = start.clone().add(end).multiplyScalar(.5);
      midpoint.z += link.target === 'evidence' ? -.5 : .34;
      const curve = new THREE.QuadraticBezierCurve3(start, midpoint, end);
      const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(36));
      const object = new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: 0x79d5b4, transparent: true, opacity: .36 }));
      network.add(object);
      lineObjects.push({ object, source: link.source, target: link.target });
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = .055;
    controls.enablePan = false;
    controls.minDistance = 7.2;
    controls.maxDistance = 15;
    controls.rotateSpeed = .55;
    controls.zoomSpeed = .72;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerStart: { x: number; y: number } | null = null;
    const onPointerDown = (event: PointerEvent) => { pointerStart = { x: event.clientX, y: event.clientY }; };
    const onClick = (event: MouseEvent) => {
      if (pointerStart && Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) { pointerStart = null; return; }
      pointerStart = null;
      const rect = renderer.domElement.getBoundingClientRect();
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
    const animate = () => {
      frame = window.requestAnimationFrame(animate);
      if (rotationRef.current && !reducedRef.current) network.rotation.y += .00085;
      const selection = selectedMeshes.current;
      const selected = selection.get(selectedIdRef.current);
      if (selected) selected.halo.scale.setScalar(1 + Math.sin(performance.now() * .002) * .035);
      controls.update();
      renderer.render(scene, camera);
    };
    frame = window.requestAnimationFrame(animate);

    resetSceneRef.current = () => {
      controls.reset();
      camera.position.set(0, 0, 10.8);
      controls.target.set(0, 0, 0);
      controls.update();
      network.rotation.set(0, 0, 0);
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
      item.mesh.scale.setScalar(active ? 1.35 : 1);
      item.mesh.material.emissiveIntensity = active ? .95 : (id === 'domain' ? .8 : .48);
      item.halo.material.opacity = active ? .82 : .42;
    }
  }, [selectedId, webgl]);
  useEffect(() => {
    const included = new Set(reduced ? ['domain', 'dns', 'certificates', 'evidence', 'decision'] : nodes.map(node => node.id));
    for (const [id, item] of selectedMeshes.current) {
      const visible = included.has(id);
      item.mesh.visible = visible;
      item.halo.visible = visible;
      item.label.visible = visible;
    }
    for (const link of sceneLinks.current) link.object.visible = included.has(link.source) && included.has(link.target);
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
    <div className="digital-risk-scene-toolbar"><span><i/> INTERACTIVE EXPOSURE MODEL</span><span>NOT A LIVE SCAN</span></div>
    <div className="digital-risk-scene" ref={hostRef} role="region" aria-label="Interactive 3D model of passive domain intelligence and evidence review">
      <div className="digital-risk-scene-grid" aria-hidden="true"/>
      <div className="digital-risk-scene-orbit" aria-hidden="true"/>
      {webgl === false && <div className="digital-risk-scene-fallback"><div className="fallback-core"><Globe2 size={28}/><span>AUTHORIZED DOMAIN</span></div><div className="fallback-links"><span>DNS</span><span>Certificate records</span><span>Optional threat reports</span><span>Verified monitoring</span><span>Evidence review</span></div></div>}
      {webgl === null && <div className="digital-risk-scene-loading" aria-label="Preparing interactive model"/>}
      <div className="digital-risk-scene-key" aria-hidden="true"><span><i className="scope"/> SCOPE</span><span><i className="signal"/> PUBLIC SIGNALS</span><span><i className="review"/> HUMAN REVIEW</span></div>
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
