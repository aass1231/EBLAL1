import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { AnatomyLayer } from "../data/anatomyAssets";

export interface VisualState {
  sep: number;
  selected: string | null;
  hidden: Record<string, boolean>;
}

/** Opacity each shell reaches at full separation, so inner layers stay readable. */
const SHELL_MIN: Record<string, number> = { skin: 0.22, muscles: 0.5, skeleton: 0.85 };
const SEP_STEP = 0.22; // world units between separated shells

interface Props {
  layer: AnatomyLayer;
  url: string;
  visual: React.MutableRefObject<VisualState>;
  /** wrapper scale, used to convert world offsets back to local space */
  scaleRef: React.MutableRefObject<number>;
  register: (id: string, obj: THREE.Object3D | null) => void;
  onLoaded: (id: string, obj: THREE.Object3D) => void;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}

interface MatInfo { mat: THREE.Material; opacity: number; transparent: boolean; emissive?: THREE.Color }

export default function LayerModel({ layer, url, visual, scaleRef, register, onLoaded, onSelect, onHover }: Props) {
  const gltf = useGLTF(url);
  const group = useRef<THREE.Group>(null);
  const mats = useRef<MatInfo[]>([]);
  const dir = useMemo(() => new THREE.Vector3(), []);

  const root = useMemo(() => {
    if (!layer.node) return gltf.scene;
    const node = gltf.scene.getObjectByName(layer.node);
    if (!node) throw new Error(`Node "${layer.node}" was not found in ${layer.file}`);
    return node;
  }, [gltf.scene, layer.node, layer.file]);

  useLayoutEffect(() => {
    const list: MatInfo[] = [];
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const src = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const cloned = src.map((m) => m.clone());
      mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
      cloned.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        list.push({ mat: m, opacity: m.opacity, transparent: m.transparent, emissive: std.emissive?.clone() });
      });
      if (layer.kind === "shell") mesh.raycast = () => undefined; // shells never block organ picking
      mesh.frustumCulled = false;
    });
    mats.current = list;
    onLoaded(layer.id, root);
    return () => {
      list.forEach((i) => i.mat.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root]);

  useEffect(() => {
    register(layer.id, group.current);
    return () => register(layer.id, null);
  }, [layer.id, register]);

  const tint = useMemo(() => new THREE.Color(layer.tint), [layer.tint]);

  useFrame(({ camera, clock }) => {
    const g = group.current;
    if (!g) return;
    const v = visual.current;
    const isHidden = !!v.hidden[layer.id];
    g.visible = !isHidden;
    if (isHidden) return;

    let opacity = 1;
    if (layer.kind === "shell") {
      opacity = THREE.MathUtils.lerp(1, SHELL_MIN[layer.id] ?? 0.5, v.sep);
      if (v.selected) opacity = Math.min(opacity, 0.08);
    } else if (v.selected) {
      opacity = v.selected === layer.id ? 1 : 0.16;
    }

    // outward separation toward the camera, any orbit angle
    dir.set(camera.position.x, 0, camera.position.z).normalize();
    const off = (layer.depth * SEP_STEP * v.sep) / (scaleRef.current || 1);
    g.position.set(dir.x * off, 0, dir.z * off);

    const pulse = v.selected === layer.id ? 0.35 + Math.sin(clock.elapsedTime * 3) * 0.12 : 0;
    for (const i of mats.current) {
      i.mat.opacity = i.opacity * opacity;
      i.mat.transparent = i.transparent || opacity < 0.999;
      i.mat.depthWrite = opacity > 0.6;
      const std = i.mat as THREE.MeshStandardMaterial;
      if (std.emissive) {
        if (pulse > 0) { std.emissive.copy(tint); std.emissiveIntensity = pulse; }
        else if (i.emissive) { std.emissive.copy(i.emissive); std.emissiveIntensity = 1; }
      }
    }
  });

  const organ = layer.kind === "organ";
  return (
    <group
      ref={group}
      onClick={organ ? (e) => { e.stopPropagation(); onSelect(layer.id); } : undefined}
      onPointerOver={organ ? (e) => { e.stopPropagation(); document.body.style.cursor = "pointer"; onHover(layer.id); } : undefined}
      onPointerOut={organ ? () => { document.body.style.cursor = ""; onHover(null); } : undefined}
    >
      <primitive object={root} />
    </group>
  );
}
