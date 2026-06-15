import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { RenderPixelatedPass } from 'three/examples/jsm/postprocessing/RenderPixelatedPass.js'
import { GammaCorrectionShader } from 'three/examples/jsm/shaders/GammaCorrectionShader.js'
import { ShaderPass } from 'three/examples/jsm/Addons.js'
import { gsap } from 'gsap/gsap-core'
import GUI from 'lil-gui'

const gui = new GUI({ width: 340 })
const debugObject = {}

const canvas = document.querySelector('canvas.webgl')

const scene = new THREE.Scene()

const textureLoader = new THREE.TextureLoader()
const gltfLoader = new GLTFLoader()

const sizes = {
    width: window.innerWidth,
    height: window.innerHeight
}

window.addEventListener('resize', () =>
{
    sizes.width = window.innerWidth
    sizes.height = window.innerHeight

    camera.aspect = sizes.width / sizes.height
    camera.left = -camera.aspect
    camera.right = camera.aspect
    camera.updateProjectionMatrix()

    renderer.setSize(sizes.width, sizes.height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

    effectComposer.setSize(sizes.width, sizes.height)
})

/**
 * Camera
 */
const aspectRatio = window.innerWidth / window.innerHeight;
const camera = new THREE.OrthographicCamera(- aspectRatio, aspectRatio, 1, - 1, 0.1, 10);
camera.position.set(1.5, 1.15, 1.5)
scene.add(camera)

const controls = new OrbitControls(camera, canvas)
controls.enableDamping = true

/**
 * Renderer
 */
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true
})
renderer.setSize(sizes.width, sizes.height)
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

debugObject.clearColor = '#b1aeaa'
renderer.setClearColor(debugObject.clearColor)

/**
 * Post Processing
 */
const effectComposer = new EffectComposer(renderer)
effectComposer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
effectComposer.setSize(sizes.width, sizes.height)

const renderPass = new RenderPass(scene, camera)
effectComposer.addPass(renderPass)

debugObject.pixelSize = 1
const renderPixelatedPass = new RenderPixelatedPass(debugObject.pixelSize, scene, camera, {normalEdgeStrength: 0.95})
effectComposer.addPass(renderPixelatedPass)

// pixel size animation
const pixelSizeAnimation = gsap.fromTo(
    debugObject,
    { pixelSize: debugObject.pixelSize },
    {
        pixelSize: 6,
        duration: 6,
        yoyo: true,
        repeat: -1,
        ease: 'steps(5)',
        paused: false
    }
)
debugObject.pixelSizeAnimation = true
gui.add(debugObject, 'pixelSizeAnimation').onChange(() => pixelSizeAnimation.paused(!pixelSizeAnimation.paused())).name('animation')
gui.add(debugObject, 'pixelSize', 1, 6, 1).listen()
gui.add(renderPixelatedPass, 'normalEdgeStrength').min(0).max(2).step(0.05)
gui.add(renderPixelatedPass, 'depthEdgeStrength').min(0).max(1).step(0.05)

// fix the color
const gammaCorrectioinPass = new ShaderPass(GammaCorrectionShader)
effectComposer.addPass(gammaCorrectioinPass)

/**
 * Model
 */
gltfLoader.load(
    './models/bookstore1.glb',
    (gltf) =>
    {
        const model = gltf.scene
        model.position.y = - 0.1
        model.scale.set(0.25, 0.25, 0.25)
        scene.add(model)
    }
)

/**
 * Lights
 */
const ambientLight = new THREE.AmbientLight(0xe8e8e8, 3)
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xc59ad5, 1.0);
directionalLight.position.set(100, 100, 100);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.set(2048, 2048);
scene.add(directionalLight);

// light debug
const lightParams = {
    ambientLight: true,
    directionalLight: true,
    directionalLightColor: directionalLight.color.getHex(),
    ambientLightColor: ambientLight.color.getHex()
}

/**
 * Animate
 */
const tick = () =>
{
    // Update pixel size
    renderPixelatedPass.setPixelSize(
        Math.floor(debugObject.pixelSize)
    )

    controls.update()

    effectComposer.render()

    window.requestAnimationFrame(tick)
}

tick()