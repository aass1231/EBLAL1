import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Sparkles } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import LayerModel, { type VisualState } from "./LayerModel";
import { ErrorBoundary } from "./ErrorBoundary";
import { anatomyScroll } from "../lib/scrollState";
import type { AnatomyLayer } from "../data/anatomyAssets";

const BODY_HEIGHT = 1.8;
const BASE_DIST = 2.9;

export interface SceneApi {
  focus: (id: string | null) => void;
  setZoom: (z: number) => void;
  resetView: () => void;
}

interface SceneProps {
  layers: { layer: AnatomyLayer; url: string }[];
  visual: React.MutableRefObject<VisualState>;
  pointer: React.MutableRefObject<{ x: number; inside: boolean; manual: number | null }>;
  zoom: React.MutableRefObject<number>;
  focusTarget: React.MutableRefObject<{ target: THREE.Vector3; dist: number } | null>;
  apiRef: React.MutableRefObject<SceneApi | null>;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  onLayerError: (id: string, e: Error) => void;
  onLayerReady: (id: string) => void;
  reducedMotion: boolean;
}

function Rig({ zoom, focusTarget, reducedMotion }: Pick<SceneProps, "zoom" | "focusTarget" | "reducedMotion">) {
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, gl } = useThree();
  const desired = useRef(new THREE.Vector3());
  const prev = useRef(new THREE.Vector3());
  const off = useRef(new THREE.Vector3());

  useEffect(() => {
    // let vertical swipes scroll the page on touch devices; horizontal drags rotate
    gl.domElement.style.touchAction = "pan-y";
  }, [gl]);

  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    const k = 1 - Math.exp(-dt * (reducedMotion ? 30 : 4));
    const f = focusTarget.current;
    let dist: number;
    if (f) {
      desired.current.copy(f.target);
      dist = f.dist;
    } else {
      const top = BODY_HEIGHT - 0.12;
      const bottom = 0.14;
      desired.current.set(0, THREE.MathUtils.lerp(top, bottom, anatomyScroll.progress), 0);
      dist = BASE_DIST * zoom.current;
    }
    prev.current.copy(c.target);
    c.target.lerp(desired.current, k);
    camera.position.add(prev.current.negate().add(c.target)); // move camera by target delta
    off.current.copy(camera.position).sub(c.target);
    off.current.setLength(THREE.MathUtils.lerp(off.current.length(), dist, k));
    camera.position.copy(c.target).add(off.current);
    c.update();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableZoom={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.7}
      minPolarAngle={0.5}
      maxPolarAngle={2.5}
    />
  );
}

function Body(props: SceneProps) {
  const { layers, visual, pointer, focusTarget, apiRef, zoom } = props;
  const wrapper = useRef<THREE.Group>(null);
  const scaleRef = useRef(1);
  const objects = useRef(new Map<string, THREE.Object3D>());
  const bounds = useRef(new THREE.Box3());
  const hasBounds = useRef(false);
  const [, force] = useState(0);
  const sepTarget = useRef(0);

  const register = useCallback((id: string, obj: THREE.Object3D | null) => {
    if (obj) objects.current.set(id, obj); else objects.current.delete(id);
  }, []);

  const onLoaded = useCallback((id: string, obj: THREE.Object3D) => {
    const w = wrapper.current;
    if (!w) return;
    w.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(obj).applyMatrix4(new THREE.Matrix4().copy(w.matrixWorld).invert());
    if (box.isEmpty()) return;
    if (!hasBounds.current) { bounds.current.copy(box); hasBounds.current = true; }
    else bounds.current.union(box);
    const size = bounds.current.getSize(new THREE.Vector3());
    const center = bounds.current.getCenter(new THREE.Vector3());
    const s = size.y > 0 ? BODY_HEIGHT / size.y : 1;
    scaleRef.current = s;
    w.scale.setScalar(s);
    w.position.set(-center.x * s, -bounds.current.min.y * s, -center.z * s);
    force((n) => n + 1);
    props.onLayerReady(id);
  }, [props]);

  useEffect(() => {
    const world = new THREE.Vector3();
    apiRef.current = {
      setZoom: (z) => { zoom.current = THREE.MathUtils.clamp(z, 0.45, 1.5); },
      resetView: () => { focusTarget.current = null; zoom.current = 1; },
      focus: (id) => {
        if (!id) { focusTarget.current = null; return; }
        const obj = objects.current.get(id);
        if (!obj) return;
        const box = new THREE.Box3().setFromObject(obj);
        if (box.isEmpty()) return;
        box.getCenter(world);
        const size = box.getSize(new THREE.Vector3());
        const radius = Math.max(size.x, size.y, size.z) * 0.5;
        focusTarget.current = { target: world.clone(), dist: Math.max(0.55, radius * 3.4) };
      },
    };
    return () => { apiRef.current = null; };
  }, [apiRef, focusTarget, zoom]);

  useFrame((_, dt) => {
    const v = visual.current;
    const p = pointer.current;
    let target = 0;
    if (v.selected) target = 0;
    else if (p.manual !== null) target = p.manual;
    else if (p.inside) target = THREE.MathUtils.clamp(1 - Math.abs(p.x) * 1.15, 0, 1);
    sepTarget.current = target;
    const rate = target > v.sep ? 3.2 : 2.2; // eased open, slower reassembly
    v.sep += (target - v.sep) * (1 - Math.exp(-dt * rate));
    if (Math.abs(v.sep) < 0.001) v.sep = 0;
  });

  return (
    <group ref={wrapper}>
      {layers.map(({ layer, url }) => (
        <ErrorBoundary key={layer.id + url} onError={(e) => props.onLayerError(layer.id, e)}>
          <Suspense fallback={null}>
            <LayerModel
              layer={layer}
              url={url}
              visual={visual}
              scaleRef={scaleRef}
              register={register}
              onLoaded={onLoaded}
              onSelect={props.onSelect}
              onHover={props.onHover}
            />
          </Suspense>
        </ErrorBoundary>
      ))}
    </group>
  );
}

export default function BodyScene(props: SceneProps & { active: boolean; onContextLost: () => void }) {
  return (
    <Canvas
      frameloop={props.active ? "always" : "demand"}
      dpr={[1, window.innerWidth < 700 ? 1.5 : 2]}
      camera={{ fov: 32, position: [0, 1.6, BASE_DIST], near: 0.05, far: 40 }}
      gl={{ antialias: true, powerPreference: "high-performance", alpha: true }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); props.onContextLost(); });
      }}
      onPointerMissed={() => undefined}
    >
      <hemisphereLight args={["#9fdcff", "#0a1016", 0.7]} />
      <directionalLight position={[2.5, 3.5, 3]} intensity={2.1} color="#f4f7ff" />
      <directionalLight position={[-3, 2, -2.5]} intensity={1.6} color="#35d6ff" />
      <pointLight position={[0, 1, 1.4]} intensity={0.8} color="#ffffff" />
      <Sparkles count={60} scale={[3.2, 2.4, 3.2]} position={[0, 0.9, 0]} size={1.6} speed={0.25} opacity={0.5} color="#7fe7ff" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <ringGeometry args={[0.62, 0.64, 96]} />
        <meshBasicMaterial color="#35d6ff" transparent opacity={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}>
        <ringGeometry args={[0.95, 0.955, 96]} />
        <meshBasicMaterial color="#35d6ff" transparent opacity={0.15} />
      </mesh>
      <Body {...props} />
      <Rig zoom={props.zoom} focusTarget={props.focusTarget} reducedMotion={props.reducedMotion} />
    </Canvas>
  );
}
