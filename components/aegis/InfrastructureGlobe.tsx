import { Html, Line, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { NODE_LINKS, type NodeState, type RegionNode } from "@/lib/aegis";

const COLORS: Record<NodeState, string> = {
  healthy: "#22e39a",
  critical: "#ff0055",
  healing: "#a855f7",
};

const R = 2;

function latLonToVec3(lat: number, lon: number, radius = R) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function arcPoints(a: THREE.Vector3, b: THREE.Vector3) {
  const mid = a.clone().add(b).multiplyScalar(0.5).setLength(R * 1.28);
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  return curve.getPoints(40);
}

function NodeMarker({
  node,
  onHover,
}: {
  node: RegionNode;
  onHover: (n: RegionNode | null) => void;
}) {
  const pos = useMemo(() => latLonToVec3(node.lat, node.lon, R * 1.02), [node.lat, node.lon]);
  const halo = useRef<THREE.Mesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const color = COLORS[node.state];

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speed = node.state === "critical" ? 7 : node.state === "healing" ? 3 : 1.4;
    const p = 0.5 + 0.5 * Math.sin(t * speed);
    if (halo.current) {
      const s = 1 + p * (node.state === "healthy" ? 0.5 : 1.5);
      halo.current.scale.setScalar(s);
      const mat = halo.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (node.state === "healthy" ? 0.22 : 0.5) * (1 - p * 0.7) + 0.08;
    }
    if (core.current) {
      const mat = core.current.material as THREE.MeshBasicMaterial;
      mat.opacity = node.state === "critical" ? 0.45 + p * 0.55 : 1;
    }
  });

  return (
    <group position={pos}>
      <mesh
        ref={core}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(node);
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
        }}
      >
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshBasicMaterial color={color} transparent toneMapped={false} />
      </mesh>
      <mesh ref={halo}>
        <sphereGeometry args={[0.11, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} toneMapped={false} depthWrite={false} />
      </mesh>
      {hovered && (
        <Html distanceFactor={7} position={[0, 0.22, 0]} zIndexRange={[40, 0]}>
          <div className="pointer-events-none w-52 -translate-x-1/2 rounded-md border border-panel-border bg-popover/95 p-3 font-mono text-[11px] shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between">
              <span className="font-semibold tracking-wider text-cyan">{node.label}</span>
              <span
                className="rounded-sm px-1.5 py-0.5 text-[9px] uppercase tracking-widest"
                style={{ color, background: `${color}1f` }}
              >
                {node.state}
              </span>
            </div>
            <div className="mt-1 text-muted-foreground">{node.region}</div>
            <div className="mt-2 space-y-1">
              <Metric label="CPU" value={`${node.cpu}%`} pct={node.cpu} color={color} />
              <Metric label="MEM" value={`${node.memory}%`} pct={node.memory} color={color} />
              <Metric label="LAT" value={`${node.latency}ms`} pct={Math.min(100, node.latency * 2)} color={color} />
            </div>
          </div>
        </Html>
      )}
    </group>
  );
}

function Metric({ label, value, pct, color }: { label: string; value: string; pct: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-muted-foreground">
        <span>{label}</span>
        <span className="text-foreground">{value}</span>
      </div>
      <div className="mt-0.5 h-[3px] w-full rounded-full bg-secondary">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function Links({ nodes }: { nodes: RegionNode[] }) {
  const byId = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);
  return (
    <>
      {NODE_LINKS.map(([a, b]) => {
        const na = byId[a];
        const nb = byId[b];
        if (!na || !nb) return null;
        const pts = arcPoints(latLonToVec3(na.lat, na.lon), latLonToVec3(nb.lat, nb.lon));
        const bad = na.state !== "healthy" || nb.state !== "healthy";
        const color = bad
          ? na.state === "critical" || nb.state === "critical"
            ? COLORS.critical
            : COLORS.healing
          : "#00f3ff";
        return (
          <Line
            key={`${a}-${b}`}
            points={pts}
            color={color}
            lineWidth={bad ? 1.6 : 0.9}
            transparent
            opacity={bad ? 0.95 : 0.5}
          />
        );
      })}
    </>
  );
}

function Globe({ nodes, onHover }: { nodes: RegionNode[]; onHover: (n: RegionNode | null) => void }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.06;
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[R * 0.985, 48, 48]} />
        <meshBasicMaterial color="#04121c" transparent opacity={0.82} />
      </mesh>
      <mesh>
        <sphereGeometry args={[R, 40, 28]} />
        <meshBasicMaterial color="#00f3ff" wireframe transparent opacity={0.13} toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[R * 1.16, 32, 32]} />
        <meshBasicMaterial color="#00f3ff" transparent opacity={0.035} side={THREE.BackSide} />
      </mesh>
      <Links nodes={nodes} />
      {nodes.map((n) => (
        <NodeMarker key={n.id} node={n} onHover={onHover} />
      ))}
    </group>
  );
}

export default function InfrastructureGlobe({ nodes }: { nodes: RegionNode[] }) {
  const [, setHovered] = useState<RegionNode | null>(null);
  return (
    <Canvas flat camera={{ position: [0, 1.4, 5.6], fov: 45 }} dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[6, 6, 6]} intensity={40} color="#00f3ff" />
      <Globe nodes={nodes} onHover={setHovered} />
      <OrbitControls
        enablePan={false}
        enableZoom
        minDistance={3.6}
        maxDistance={9}
        rotateSpeed={0.6}
        autoRotate={false}
      />
    </Canvas>
  );
}
