```typescript
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

/**
 * @interface GlobeRendererOptions
 * @description Configuration options for the GlobeRenderer.
 * @property {number} [cameraFov=75] - Camera's field of view.
 * @property {number} [cameraNear=0.1] - Camera's near clipping plane.
 * @property {number} [cameraFar=1000] - Camera's far clipping plane.
 * @property {THREE.Vector3} [cameraInitialPosition=new THREE.Vector3(0, 0, 5)] - Initial position of the camera.
 * @property {boolean} [enableDamping=true] - Enable damping (inertia) for controls.
 * @property {number} [dampingFactor=0.05] - Damping factor for controls.
 * @property {number} [minDistance=2] - Minimum zoom distance for controls.
 * @property {number} [maxDistance=10] - Maximum zoom distance for controls.
 * @property {boolean} [enablePan=false] - Enable panning for controls.
 * @property {number} [ambientLightIntensity=0.5] - Intensity of the ambient light.
 * @property {number} [directionalLightIntensity=0.8] - Intensity of the directional light.
 * @property {THREE.Vector3} [directionalLightPosition=new THREE.Vector3(5, 5, 5)] - Position of the directional light.
 * @property {boolean} [autoRotate=false] - Automatically rotate the globe.
 * @property {number} [autoRotateSpeed=2.0] - Speed of auto-rotation.
 */
export interface GlobeRendererOptions {
    cameraFov?: number;
    cameraNear?: number;
    cameraFar?: number;
    cameraInitialPosition?: THREE.Vector3;
    enableDamping?: boolean;
    dampingFactor?: number;
    minDistance?: number;
    maxDistance?: number;
    enablePan?: boolean;
    ambientLightIntensity?: number;
    directionalLightIntensity?: number;
    directionalLightPosition?: THREE.Vector3;
    autoRotate?: boolean;
    autoRotateSpeed?: number;
}

/**
 * @class GlobeRenderer
 * @description A utility class for managing the Three.js scene, camera, and rendering loop
 * for a 3D globe visualization. It handles initialization, resizing, lighting, and interactive controls.
 */
export class GlobeRenderer {
    private scene: THREE.Scene;
    private camera: THREE.PerspectiveCamera;
    private renderer: THREE.WebGLRenderer;
    private controls: OrbitControls;
    private container: HTMLElement;
    private animationFrameId: number | null = null;
    private options: Required<GlobeRendererOptions>;

    /**
     * @constructor
     * @param {HTMLElement} container - The DOM element where the Three.js canvas will be appended.
     * @param {GlobeRendererOptions} [options] - Optional configuration for the renderer.
     */
    constructor(container: HTMLElement, options?: GlobeRendererOptions) {
        this.container = container;
        this.options = {
            cameraFov: 75,
            cameraNear: 0.1,
            cameraFar: 1000,
            cameraInitialPosition: new THREE.Vector3(0, 0, 5),
            enableDamping: true,
            dampingFactor: 0.05,
            minDistance: 2,
            maxDistance: 10,
            enablePan: false,
            ambientLightIntensity: 0.5,
            directionalLightIntensity: 0.8,
            directionalLightPosition: new THREE.Vector3(5, 5, 5),
            autoRotate: false,
            autoRotateSpeed: 2.0,
            ...options
        };

        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(
            this.options.cameraFov,
            this.container.clientWidth / this.container.clientHeight,
            this.options.cameraNear,
            this.options.cameraFar
        );
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // alpha: true for transparent background

        this.init();
        this.animate = this.animate.bind(this); // Ensure 'this' context is preserved for animation loop
        window.addEventListener('resize', this.onWindowResize.bind(this));
    }

    /**
     * @private
     * @method init
     * @description Initializes the renderer, camera, controls, and lighting.
     */
    private init(): void {
        // Renderer setup
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.renderer.domElement);
        this.renderer.outputEncoding = THREE.sRGBEncoding; // Recommended for better color accuracy

        // Camera position
        this.camera.position.copy(this.options.cameraInitialPosition);

        // Controls
        this.controls = new OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = this.options.enableDamping;
        this.controls.dampingFactor = this.options.dampingFactor;
        this.controls.minDistance = this.options.minDistance;
        this.controls.maxDistance = this.options.maxDistance;
        this.controls.enablePan = this.options.enablePan;
        this.controls.autoRotate = this.options.autoRotate;
        this.controls.autoRotateSpeed = this.options.autoRotateSpeed;

        // Lighting
        this.addLights();

        // Start animation loop
        this.startAnimation();
    }

    /**
     * @private
     * @method addLights
     * @description Adds ambient and directional lights to the scene.
     */
    private addLights(): void {
        const ambientLight = new THREE.AmbientLight(0xffffff, this.options.ambientLightIntensity);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, this.options.directionalLightIntensity);
        directionalLight.position.copy(this.options.directionalLightPosition).normalize();
        this.scene.add(directionalLight);
    }

    /**
     * @private
     * @method animate
     * @description The main rendering loop, continuously updates controls and renders the scene.
     */
    private animate(): void {
        this.animationFrameId = requestAnimationFrame(this.animate);

        this.controls.update(); // Required if controls.enableDamping or controls.autoRotate are true
        this.renderer.render(this.scene, this.camera);
    }

    /**
     * @public
     * @method startAnimation
     * @description Starts the Three.js animation loop.
     */
    public startAnimation(): void {
        if (!this.animationFrameId) {
            this.animate();
        }
    }

    /**
     * @public
     * @method stopAnimation
     * @description Stops the Three.js animation loop.
     */
    public stopAnimation(): void {
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
        }
    }

    /**
     * @public
     * @method addObject
     * @param {THREE.Object3D} object - A Three.js object to add to the scene.
     * @description Adds a Three.js object to the managed scene.
     */
    public addObject(object: THREE.Object3D): void {
        this.scene.add(object);
    }

    /**
     * @public
     * @method removeObject
     * @param {THREE.Object3D} object - A Three.js object to remove from the scene.
     * @description Removes a Three.js object from the managed scene.
     */
    public removeObject(object: THREE.Object3D): void {
        this.scene.remove(object);
    }

    /**
     * @public
     * @method getScene
     * @returns {THREE.Scene} The managed Three.js scene.
     */
    public getScene(): THREE.Scene {
        return this.scene;
    }

    /**
     * @public
     * @method getCamera
     * @returns {THREE.PerspectiveCamera} The managed Three.js camera.
     */
    public getCamera(): THREE.PerspectiveCamera {
        return this.camera;
    }

    /**
     * @public
     * @method getRenderer
     * @returns {THREE.WebGLRenderer} The managed Three.js WebGLRenderer.
     */
    public getRenderer(): THREE.WebGLRenderer {
        return this.renderer;
    }

    /**
     * @private
     * @method onWindowResize
     * @description Handles window resize events, updating camera aspect ratio and renderer size.
     */
    private onWindowResize(): void {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    /**
     * @public
     * @method dispose
     * @description Cleans up the renderer, controls, and removes event listeners to prevent memory leaks.
     * It's crucial to call this method when the component utilizing GlobeRenderer unmounts.
     */
    public dispose(): void {
        this.stopAnimation();
        window.removeEventListener('resize', this.onWindowResize.bind(this));

        // Remove the canvas from the DOM
        if (this.container && this.renderer.domElement && this.renderer.domElement.parentNode === this.container) {
            this.container.removeChild(this.renderer.domElement);
        }

        // Dispose Three.js resources
        this.renderer.dispose();
        this.controls.dispose();

        // Recursively dispose objects in the scene to free up GPU memory
        this.scene.traverse((object: THREE.Object3D) => {
            if ((object as THREE.Mesh).isMesh) {
                const mesh = object as THREE.Mesh;
                if (mesh.geometry) {
                    mesh.geometry.dispose();
                }
                if (mesh.material) {
                    if (Array.isArray(mesh.material)) {
                        mesh.material.forEach(material => material.dispose());
                    } else {
                        mesh.material.dispose();
                    }
                }
            }
        });
        this.scene.clear();
    }
}
```