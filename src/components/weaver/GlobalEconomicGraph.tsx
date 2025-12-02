import React, { useRef, useEffect, useContext, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { AIContext, AIModelProvider } from '../../context/AIContext'; // Assuming AIContext path

// Define a simplified interface for an economic hub for visualization
interface EconomicHub {
    id: string;
    name: string;
    lat: number;
    lon: number;
    value: number; // e.g., total cost, total usage
}

// Define a simplified interface for an economic flow (arc)
interface EconomicFlow {
    id: string;
    source: EconomicHub;
    target: EconomicHub;
    value: number; // e.g., cost of transaction, data volume
    color?: THREE.Color;
    speed?: number; // For future animation along the arc
}

const GlobalEconomicGraph: React.FC = () => {
    const mountRef = useRef<HTMLDivElement>(null);
    const { state } = useContext(AIContext); // Use AIContext to drive data

    // Three.js scene elements
    const sceneRef = useRef<THREE.Scene | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const controlsRef = useRef<OrbitControls | null>(null);
    const globeMeshRef = useRef<THREE.Mesh | null>(null);

    // State for dynamic data points/flows
    const [economicHubs, setEconomicHubs] = useState<EconomicHub[]>([]);
    const [economicFlows, setEconomicFlows] = useState<EconomicFlow[]>([]);

    // Constants for the globe
    const GLOBE_RADIUS = 5;
    const ARC_SEGMENTS = 30; // Number of segments for each arc

    // Helper function to convert lat/lon to 3D Cartesian coordinates
    const latLonToCartesian = useCallback((lat: number, lon: number, radius: number) => {
        const phi = (90 - lat) * Math.PI / 180;
        const theta = (lon + 180) * Math.PI / 180; // Add 180 to align with Three.js default orientation
        const x = -(radius * Math.sin(phi) * Math.cos(theta));
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.sin(theta);
        return new THREE.Vector3(x, y, z);
    }, []);

    // Function to create a curved arc between two points on the globe's surface
    const createArc = useCallback((startPoint: THREE.Vector3, endPoint: THREE.Vector3, color: THREE.Color, value: number) => {
        // Calculate the midpoint between the two points
        const midPoint = new THREE.Vector3().addVectors(startPoint, endPoint).multiplyScalar(0.5);
        
        // Get distance between points
        const distance = startPoint.distanceTo(endPoint);

        // Calculate a control point that is elevated above the globe
        const maxArcHeight = GLOBE_RADIUS * 0.8; // Max height relative to globe radius
        const arcHeight = Math.min(distance * 0.4, maxArcHeight); // Arc height proportional to distance, capped

        // Vector pointing from the center of the globe towards the midpoint
        const midPointToCenter = midPoint.clone().normalize();

        // Elevate the control point radially outwards
        const controlPoint = midPoint.clone().addScaledVector(midPointToCenter, arcHeight);

        // Create a quadratic bezier curve for the arc
        const curve = new THREE.QuadraticBezierCurve3(startPoint, controlPoint, endPoint);
        const points = curve.getPoints(ARC_SEGMENTS);
        
        const material = new THREE.LineBasicMaterial({
            color: color,
            linewidth: Math.min(Math.max(1, value / 500), 5), // Line width based on value, clamped and scaled
            transparent: true,
            opacity: 0.8
        });
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, material);
        return line;
    }, [GLOBE_RADIUS, ARC_SEGMENTS]);


    // --- Data Simulation / Integration with AIContext ---
    useEffect(() => {
        // Define some fixed data centers/hubs with geographical coordinates
        // These serve as our 'economic hubs' for AI-related activities
        const dummyHubs: EconomicHub[] = [
            { id: 'us-east-1', name: 'N. Virginia (AWS)', lat: 38.02, lon: -78.43, value: 0 },
            { id: 'us-west-2', name: 'Oregon (AWS)', lat: 43.80, lon: -120.55, value: 0 },
            { id: 'europe-west-1', name: 'Ireland (AWS)', lat: 53.42, lon: -8.24, value: 0 },
            { id: 'europe-central-1', name: 'Frankfurt (GCP)', lat: 50.11, lon: 8.68, value: 0 },
            { id: 'asia-southeast-1', name: 'Singapore (Azure)', lat: 1.35, lon: 103.82, value: 0 },
            { id: 'ap-southeast-2', name: 'Sydney (Azure)', lat: -33.86, lon: 151.20, value: 0 },
            { id: 'us-central-1', name: 'Iowa (GCP)', lat: 41.88, lon: -93.09, value: 0 },
            { id: 'japan-east-1', name: 'Tokyo (OpenAI)', lat: 35.67, lon: 139.65, value: 0 },
            { id: 'korea-central', name: 'Seoul (Anthropic)', lat: 37.56, lon: 126.97, value: 0 },
        ];

        const updateFlows = () => {
            const newFlows: EconomicFlow[] = [];
            const currentHubValues: Record<string, number> = {};
            dummyHubs.forEach(hub => currentHubValues[hub.id] = 0); // Reset hub values

            // Map some AIModelProviders to dummy hubs for visualization
            const providerToHubMap: Record<AIModelProvider, EconomicHub> = {
                [AIModelProvider.OpenAI]: dummyHubs[7], // Tokyo
                [AIModelProvider.Google]: dummyHubs[6], // Iowa
                [AIModelProvider.Anthropic]: dummyHubs[8], // Seoul
                [AIModelProvider.Mistral]: dummyHubs[3], // Frankfurt
                [AIModelProvider.Azure]: dummyHubs[4], // Singapore
                [AIModelProvider.AWS]: dummyHubs[0], // N. Virginia
                [AIModelProvider.Cohere]: dummyHubs[1], // Oregon
                [AIModelProvider.Groq]: dummyHubs[0], // N. Virginia
                [AIModelProvider.HuggingFace]: dummyHubs[3], // Frankfurt
                [AIModelProvider.Local]: dummyHubs[1], // Oregon
                [AIModelProvider.Custom]: dummyHubs[5], // Sydney
            };

            const usedModels = state.availableModels.filter(m => state.modelCostTracking[m.id]);

            usedModels.forEach(model => {
                const costData = state.modelCostTracking[model.id];
                const sourceHub = providerToHubMap[model.provider];
                if (!sourceHub || !costData) return;

                // Accumulate value for the source hub
                currentHubValues[sourceHub.id] += costData.totalCost;

                // Create "flows" to other random hubs from this source, simulating data/cost transfer
                // The number of flows is proportional to the model's total cost
                for (let i = 0; i < Math.min(Math.floor(costData.totalCost / 200), 5); i++) { // Max 5 flows per model per update cycle
                    const targetHub = dummyHubs[Math.floor(Math.random() * dummyHubs.length)];
                    if (sourceHub.id === targetHub.id) continue; // No self-flows

                    const flowValue = (Math.random() * costData.totalCost / 5).toFixed(2); // Portion of total cost for this flow
                    newFlows.push({
                        id: `flow-${model.id}-${sourceHub.id}-${targetHub.id}-${i}`,
                        source: sourceHub,
                        target: targetHub,
                        value: parseFloat(flowValue),
                        color: new THREE.Color(`hsl(${Math.random() * 360}, 100%, 50%)`), // Random vibrant color
                        speed: Math.random() * 0.005 + 0.001 // Simulated speed for moving particles along the arc (if implemented)
                    });
                }
            });

            // Update economic hubs with aggregated values
            const updatedHubs = dummyHubs.map(hub => ({ ...hub, value: currentHubValues[hub.id] || 0 }));
            setEconomicHubs(updatedHubs);
            setEconomicFlows(newFlows);
        };

        const interval = setInterval(updateFlows, 5000); // Update flows every 5 seconds
        updateFlows(); // Initial update on component mount
        return () => clearInterval(interval);

    }, [state.modelCostTracking, state.availableModels]); // Rerun if AI context data for models or costs changes


    // --- Three.js Setup and Animation Loop ---
    useEffect(() => {
        if (!mountRef.current) return;

        // Scene
        const scene = new THREE.Scene();
        sceneRef.current = scene;
        scene.background = new THREE.Color(0x000000); // Black background

        // Camera
        const camera = new THREE.PerspectiveCamera(75, mountRef.current.clientWidth / mountRef.current.clientHeight, 0.1, 1000);
        cameraRef.current = camera;
        camera.position.z = 10;
        camera.position.y = 5;
        camera.lookAt(scene.position);

        // Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        rendererRef.current = renderer;
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
        mountRef.current.appendChild(renderer.domElement);

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controlsRef.current = controls;
        controls.enableDamping = true; // smooth damping
        controls.dampingFactor = 0.05;
        controls.minDistance = 7;
        controls.maxDistance = 20;

        // Lights
        const ambientLight = new THREE.AmbientLight(0x404040, 2); // Soft white ambient light
        scene.add(ambientLight);
        const pointLight = new THREE.PointLight(0xffffff, 1); // White point light
        pointLight.position.set(10, 10, 10);
        scene.add(pointLight);

        // Globe
        const geometry = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
        const textureLoader = new THREE.TextureLoader();
        let globeMaterial: THREE.MeshPhongMaterial; // Declare outside to make accessible for cleanup
        textureLoader.load('/textures/8k_earth_daymap.jpg', (texture) => {
            globeMaterial = new THREE.MeshPhongMaterial({ map: texture });
            const globeMesh = new THREE.Mesh(geometry, globeMaterial);
            globeMeshRef.current = globeMesh;
            scene.add(globeMesh);
        });

        // Stars background
        const starGeometry = new THREE.BufferGeometry();
        const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.1 });
        const starVertices: number[] = [];
        for (let i = 0; i < 10000; i++) {
            const x = THREE.MathUtils.randFloatSpread(200);
            const y = THREE.MathUtils.randFloatSpread(200);
            const z = THREE.MathUtils.randFloatSpread(200);
            starVertices.push(x, y, z);
        }
        starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
        const stars = new THREE.Points(starGeometry, starMaterial);
        scene.add(stars);

        // Handle window resize
        const handleResize = () => {
            if (mountRef.current) {
                camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
                camera.updateProjectionMatrix();
                renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
            }
        };
        window.addEventListener('resize', handleResize);

        // Animation loop
        const animate = () => {
            requestAnimationFrame(animate);
            controls.update(); // Required if controls.enableDamping is true

            if (globeMeshRef.current) {
                globeMeshRef.current.rotation.y += 0.001; // Slow continuous rotation
            }
            
            // Render the scene
            renderer.render(scene, camera);
        };
        animate();

        // Cleanup function for Three.js resources
        return () => {
            window.removeEventListener('resize', handleResize);
            if (mountRef.current && renderer.domElement) {
                mountRef.current.removeChild(renderer.domElement);
            }
            
            // Dispose Three.js objects to prevent memory leaks
            scene.traverse((obj) => {
                if (obj instanceof THREE.Mesh) {
                    obj.geometry.dispose();
                    if (Array.isArray(obj.material)) {
                        obj.material.forEach(material => material.dispose());
                    } else {
                        obj.material.dispose();
                    }
                }
                if (obj instanceof THREE.Line) {
                    obj.geometry.dispose();
                    if (Array.isArray(obj.material)) {
                        obj.material.forEach(material => material.dispose());
                    } else {
                        obj.material.dispose();
                    }
                }
                if (obj instanceof THREE.Points) {
                    obj.geometry.dispose();
                    obj.material.dispose();
                }
            });
            scene.clear();
            geometry.dispose();
            if (globeMaterial) globeMaterial.dispose();
            starGeometry.dispose();
            starMaterial.dispose();
            renderer.dispose();
            controls.dispose();
        };
    }, []); // Empty dependency array means this runs once on mount

    // --- Dynamic Data Overlay (Hubs and Flows) ---
    useEffect(() => {
        if (!sceneRef.current) return;

        // Remove old dynamic objects (hubs and flows)
        const objectsToRemove = sceneRef.current.children.filter(obj => obj.userData.isDynamicFlow || obj.userData.isEconomicHub);
        objectsToRemove.forEach(obj => {
            sceneRef.current?.remove(obj);
            if (obj instanceof THREE.Mesh || obj instanceof THREE.Line) {
                obj.geometry.dispose();
                if (Array.isArray(obj.material)) {
                    obj.material.forEach(material => material.dispose());
                } else {
                    obj.material.dispose();
                }
            }
        });

        // Add new hubs (simple pulsing dots)
        economicHubs.forEach(hub => {
            const point = latLonToCartesian(hub.lat, hub.lon, GLOBE_RADIUS + 0.05); // Slightly above globe surface
            const dotGeometry = new THREE.SphereGeometry(0.08, 16, 16);
            const dotMaterial = new THREE.MeshBasicMaterial({ 
                color: 0x00ff00, // Green for hubs
                transparent: true,
                opacity: Math.min(0.5 + hub.value / 10000, 1.0) // Brighter/more opaque with higher economic value
            }); 
            const dot = new THREE.Mesh(dotGeometry, dotMaterial);
            dot.position.copy(point);
            dot.userData.isEconomicHub = true; // Mark for easy removal
            sceneRef.current?.add(dot);
        });

        // Add new flows (arcs)
        economicFlows.forEach(flow => {
            const startPoint = latLonToCartesian(flow.source.lat, flow.source.lon, GLOBE_RADIUS + 0.05);
            const endPoint = latLonToCartesian(flow.target.lat, flow.target.lon, GLOBE_RADIUS + 0.05);
            const arc = createArc(startPoint, endPoint, flow.color || new THREE.Color(0xffff00), flow.value); // Default to yellow if no color
            arc.userData.isDynamicFlow = true; // Mark for easy removal
            sceneRef.current?.add(arc);
        });

    }, [economicHubs, economicFlows, latLonToCartesian, createArc]);


    return (
        <div className="relative w-full h-full min-h-[500px] flex justify-center items-center bg-gray-900 overflow-hidden rounded-lg">
            <div ref={mountRef} className="w-full h-full" />
            <div className="absolute top-4 left-4 p-4 bg-black bg-opacity-70 text-white rounded-lg max-w-xs text-sm pointer-events-none">
                <h3 className="font-bold text-lg mb-2 text-cyan-400">AI Global Economic Flows</h3>
                <p className="mb-1 text-gray-400">Visualizing simulated AI resource consumption & cost flows across hypothetical data centers from the AI Context.</p>
                <div className="mt-2 space-y-1">
                    {economicHubs.sort((a,b) => b.value - a.value).map(hub => ( // Sort to show highest value first
                        <p key={hub.id} className="text-gray-300">
                            <strong>{hub.name}:</strong> <span className="font-mono text-green-400">${hub.value.toFixed(2)}</span>
                        </p>
                    ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">Rotate with mouse, zoom with scroll.</p>
            </div>
        </div>
    );
};

export default GlobalEconomicGraph;