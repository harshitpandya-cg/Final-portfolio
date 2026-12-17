import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';

const HeroMonogramCanvas = forwardRef(({ isMobile, currentBeat = 1 }, ref) => {
  const mountRef = useRef(null);
  const stateRef = useRef({
    renderer: null,
    scene: null,
    camera: null,
    group: null,
    solidMeshes: [],
    wireframeMeshes: [],
    solidMat: null,
    coralMat: null,
    wireMat: null,
    accentCube: null,
    ambientLight: null,
    dirLight: null,
    fillLight: null,
    topLight: null,
    pointLight: null,
    cursorLight: null,
    shimmerPoints: null,
    sparksPoints: null,
    sparks: [],
    sphereDiameter: 1,
    targetTiltX: 0,
    targetTiltY: 0,
    currentTiltX: 0,
    currentTiltY: 0,
    burstSpinVelocity: 0,
    burstSpinAngle: 0,
    emissivePulse: 0,
    glintTimer: 0,
    lastProgress: 0,
    isVisible: true,
    isInitialized: false,
    animId: null,
    currentShineColor: new THREE.Color(0xb9bec5),
    targetShineColor: new THREE.Color(0xb9bec5),
    shineUniforms: null,
    normTex: null,
    roughTex: null,
    envTexture: null,
  });

  // 3-Beat morph logic directly updating materials without re-render
  const applyProgress = (scrollProgress) => {
    stateRef.current.lastProgress = scrollProgress;
    const { solidMat, wireMat, solidMeshes, wireframeMeshes } = stateRef.current;
    if (!solidMat || !wireMat) return;

    if (scrollProgress < 0.33) {
      // Beat 1: "I design it." -> Pure solid 3D brushed aerospace titanium form
      solidMat.opacity = 1;
      wireMat.opacity = 0;
      solidMeshes.forEach((m) => (m.visible = true));
      wireframeMeshes.forEach((m) => (m.visible = false));
    } else if (scrollProgress < 0.66) {
      // Beat 2: Blueprint wireframe overlay
      const p = (scrollProgress - 0.33) / 0.33;
      solidMat.opacity = Math.max(0.18, 1 - p * 0.72);
      wireMat.opacity = Math.min(1, p * 1.4);
      solidMeshes.forEach((m) => (m.visible = true));
      wireframeMeshes.forEach((m) => (m.visible = true));
    } else {
      // Beat 3: Full solid assembly
      const p = (scrollProgress - 0.66) / 0.34;
      solidMat.opacity = Math.min(1, 0.28 + p * 0.72);
      wireMat.opacity = Math.max(0, 1 - p * 1.2);
      solidMeshes.forEach((m) => (m.visible = true));
      wireframeMeshes.forEach((m) => (m.visible = p < 0.8));
    }
  };

  // Color updates for Dark/Light mode transitions
  const applyThemeColors = (mode) => {
    const isLight = mode === 'light';
    const { solidMat, coralMat, ambientLight, dirLight, fillLight, topLight, pointLight } = stateRef.current;
    if (!solidMat) return;

    if (isLight) {
      // Light Mode: Black obsidian / ink titanium under protective glass with pure white specular sheen
      solidMat.color.set(0x141311);
      solidMat.roughness = 0.22;
      solidMat.metalness = 0.94;
      solidMat.clearcoat = 1.0;
      solidMat.clearcoatRoughness = 0.05;
      solidMat.envMapIntensity = 1.5;

      if (coralMat) {
        coralMat.color.set(0xf0552d);
        coralMat.metalness = 0.88;
        coralMat.roughness = 0.22;
        coralMat.clearcoat = 1.0;
        coralMat.clearcoatRoughness = 0.05;
        coralMat.envMapIntensity = 1.5;
      }
      if (ambientLight) ambientLight.intensity = 1.25;
      if (dirLight) {
        dirLight.color.set(0xffffff);
        dirLight.intensity = 2.6;
      }
      if (fillLight) fillLight.intensity = 1.0;
      if (topLight) topLight.intensity = 1.2;
      if (pointLight) pointLight.intensity = 0.9;

      stateRef.current.targetShineColor.set(0xffffff); // White shine in light mode
    } else {
      // Dark Mode: Clean aerospace brushed steel / gunmetal shield with light grey shine
      solidMat.color.set(0xdedad2);
      solidMat.roughness = 0.19;
      solidMat.metalness = 0.96;
      solidMat.clearcoat = 0.92;
      solidMat.clearcoatRoughness = 0.05;
      solidMat.envMapIntensity = 1.6;

      if (coralMat) {
        coralMat.color.set(0xf0552d);
        coralMat.metalness = 0.88;
        coralMat.roughness = 0.22;
        coralMat.clearcoat = 0.95;
        coralMat.clearcoatRoughness = 0.05;
        coralMat.envMapIntensity = 1.6;
      }
      if (ambientLight) ambientLight.intensity = 1.0;
      if (dirLight) {
        dirLight.color.set(0xffffff);
        dirLight.intensity = 2.4;
      }
      if (fillLight) fillLight.intensity = 0.9;
      if (topLight) topLight.intensity = 1.1;
      if (pointLight) pointLight.intensity = 1.2;

      stateRef.current.targetShineColor.set(0xb9bec5); // Light grey shine in dark mode
    }
  };

  useImperativeHandle(
    ref,
    () => ({
      updateProgress: (scrollProgress) => {
        applyProgress(scrollProgress);
      },
      updateTheme: (mode) => {
        applyThemeColors(mode);
      },
    }),
    []
  );

  // Observe theme mode changes on <html>
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const mo = new MutationObserver(() => {
      const mode = document.documentElement.getAttribute('data-mode') || 'dark';
      applyThemeColors(mode);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
    return () => mo.disconnect();
  }, []);

  // Three.js Mount & Progressive Idle Lifecycle
  useEffect(() => {
    const container = mountRef.current;
    if (!container || isMobile) return;

    const state = stateRef.current;
    let isDisposed = false;
    let animId = null;
    let ro = null;
    let io = null;

    // Helper: Schedule task in idle slice or immediate fallback
    const runSlice = (callback) => {
      if (isDisposed) return;
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        window.requestIdleCallback(() => {
          if (!isDisposed) callback();
        }, { timeout: 120 });
      } else {
        setTimeout(() => {
          if (!isDisposed) callback();
        }, 0);
      }
    };

    // ── SLICE 1: Renderer, Scene, Camera Setup ──
    const initSlice1 = () => {
      if (isDisposed) return;
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      stateRef.current.scene = scene;

      const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
      stateRef.current.camera = camera;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      
      // Keep hidden until initSlice4 compiles shaders & renders first frame to prevent blink
      const isIntroDone = typeof window !== 'undefined' && Boolean(window.__introDone);
      renderer.domElement.style.opacity = '0';
      renderer.domElement.style.willChange = 'opacity';
      renderer.domElement.style.transition = 'opacity 0.25s cubic-bezier(0.16, 1, 0.3, 1)';
      container.appendChild(renderer.domElement);
      stateRef.current.renderer = renderer;

      // Fit camera initially
      camera.position.set(0, 0, 15);
      camera.lookAt(0, 0, 0);

      if (isIntroDone) {
        initSlice2();
      } else {
        runSlice(initSlice2);
      }
    };

    // ── SLICE 2: Textures, Studio PMREM Environment & Lights ──
    const initSlice2 = () => {
      if (isDisposed) return;
      const { renderer, scene } = stateRef.current;
      if (!renderer || !scene) return;

      // 1. Procedural Micro-Brushed Tangent Space Normal & Roughness Maps (256x256)
      const size = 256;
      const canvasNorm = document.createElement('canvas');
      canvasNorm.width = size;
      canvasNorm.height = size;
      const ctxNorm = canvasNorm.getContext('2d');

      const canvasRough = document.createElement('canvas');
      canvasRough.width = size;
      canvasRough.height = size;
      const ctxRough = canvasRough.getContext('2d');

      ctxNorm.fillStyle = '#8080ff';
      ctxNorm.fillRect(0, 0, size, size);

      ctxRough.fillStyle = '#333333';
      ctxRough.fillRect(0, 0, size, size);

      // Draw high-frequency linear lathe/brush micro-grooves
      for (let i = 0; i < 350; i++) {
        const y = Math.random() * size;
        const len = 35 + Math.random() * 100;
        const x = Math.random() * size;
        const alpha = 0.035 + Math.random() * 0.045;

        const rVar = Math.floor(128 + (Math.random() - 0.5) * 18);
        ctxNorm.strokeStyle = `rgba(${rVar}, 128, 255, ${alpha})`;
        ctxNorm.lineWidth = 1;
        ctxNorm.beginPath();
        ctxNorm.moveTo(x, y);
        ctxNorm.lineTo((x + len) % size, y);
        ctxNorm.stroke();

        const roughVal = Math.floor(45 + Math.random() * 22);
        ctxRough.strokeStyle = `rgba(${roughVal}, ${roughVal}, ${roughVal}, ${alpha * 1.4})`;
        ctxRough.lineWidth = 1;
        ctxRough.beginPath();
        ctxRough.moveTo(x, y);
        ctxRough.lineTo((x + len) % size, y);
        ctxRough.stroke();
      }

      const normTex = new THREE.CanvasTexture(canvasNorm);
      normTex.wrapS = THREE.RepeatWrapping;
      normTex.wrapT = THREE.RepeatWrapping;
      normTex.repeat.set(4, 4);
      stateRef.current.normTex = normTex;

      const roughTex = new THREE.CanvasTexture(canvasRough);
      roughTex.wrapS = THREE.RepeatWrapping;
      roughTex.wrapT = THREE.RepeatWrapping;
      roughTex.repeat.set(4, 4);
      stateRef.current.roughTex = roughTex;

      // 2. Procedural Studio PMREM Environment Map
      const envCanvas = document.createElement('canvas');
      envCanvas.width = 256;
      envCanvas.height = 128;
      const ctx = envCanvas.getContext('2d');

      const bgGrad = ctx.createLinearGradient(0, 0, 0, 128);
      bgGrad.addColorStop(0, '#16191e');
      bgGrad.addColorStop(0.5, '#0e1013');
      bgGrad.addColorStop(1, '#08090a');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 256, 128);

      // Key Softbox Panel: Top-Left overhead
      const p1 = ctx.createLinearGradient(20, 8, 120, 75);
      p1.addColorStop(0, 'rgba(255, 255, 255, 0.98)');
      p1.addColorStop(0.7, 'rgba(235, 242, 255, 0.7)');
      p1.addColorStop(1, 'rgba(235, 242, 255, 0)');
      ctx.fillStyle = p1;
      ctx.fillRect(15, 8, 110, 65);

      // Horizon Rim Strip Reflection
      const p2 = ctx.createLinearGradient(0, 46, 0, 82);
      p2.addColorStop(0, 'rgba(220, 230, 245, 0)');
      p2.addColorStop(0.5, 'rgba(235, 242, 255, 0.9)');
      p2.addColorStop(1, 'rgba(220, 230, 245, 0)');
      ctx.fillStyle = p2;
      ctx.fillRect(0, 46, 256, 36);

      // Low Warm Rim Kick Panel
      const p3 = ctx.createLinearGradient(160, 20, 240, 75);
      p3.addColorStop(0, 'rgba(240, 140, 100, 0.55)');
      p3.addColorStop(1, 'rgba(240, 140, 100, 0)');
      ctx.fillStyle = p3;
      ctx.fillRect(160, 20, 80, 55);

      const envTexture = new THREE.CanvasTexture(envCanvas);
      envTexture.mapping = THREE.EquirectangularReflectionMapping;
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envMap = pmrem.fromEquirectangular(envTexture).texture;
      pmrem.dispose();
      envTexture.dispose();
      scene.environment = envMap;
      stateRef.current.envTexture = envMap;

      // 3. Studio 3-Point Lighting Setup
      const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
      scene.add(ambientLight);
      stateRef.current.ambientLight = ambientLight;

      // Key Light: Crisp white directional light catching top-right chamfers
      const dirLight = new THREE.DirectionalLight(0xffffff, 2.4);
      dirLight.position.set(5.5, 8.5, 7.5);
      scene.add(dirLight);
      stateRef.current.dirLight = dirLight;

      // Fill Light: Slate fill balancing deep shadows
      const fillLight = new THREE.DirectionalLight(0x9ca3af, 0.9);
      fillLight.position.set(-5.5, -4.0, 4.5);
      scene.add(fillLight);
      stateRef.current.fillLight = fillLight;

      // Top Rim Light: Catches top bevels
      const topLight = new THREE.DirectionalLight(0xd1d5db, 1.1);
      topLight.position.set(0, 8.0, -2.0);
      scene.add(topLight);
      stateRef.current.topLight = topLight;

      // Coral Rim Backlight
      const rimLight = new THREE.PointLight(0xf0552d, 1.2, 16);
      rimLight.position.set(0, -3.5, -3.5);
      scene.add(rimLight);
      stateRef.current.pointLight = rimLight;

      // Cursor Follow Specular Light
      const cursorLight = new THREE.PointLight(0xffffff, 1.8, 12);
      cursorLight.position.set(0, 0, 3.8);
      scene.add(cursorLight);
      stateRef.current.cursorLight = cursorLight;

      const isIntroDone = typeof window !== 'undefined' && Boolean(window.__introDone);
      if (isIntroDone) {
        initSlice3();
      } else {
        runSlice(initSlice3);
      }
    };

    // ── SLICE 3: Chamfered Monogram Shapes, Materials & Particles ──
    const initSlice3 = () => {
      if (isDisposed) return;
      const { scene, normTex, roughTex } = stateRef.current;
      if (!scene) return;

      const group = new THREE.Group();
      scene.add(group);
      stateRef.current.group = group;

      // Precision chamfer bevels catching crisp specular highlights
      const extrudeSettings = {
        depth: 0.72,
        bevelEnabled: true,
        bevelSegments: 5,
        steps: 1,
        bevelSize: 0.032,
        bevelThickness: 0.035,
      };

      // Construct "HP" Straight-edged Monogram shapes
      const shapes = [];

      // 'H' Left Stem
      const hLeft = new THREE.Shape();
      hLeft.moveTo(-2.4, -2.3);
      hLeft.lineTo(-1.6, -2.3);
      hLeft.lineTo(-1.6, 2.3);
      hLeft.lineTo(-2.4, 2.3);
      hLeft.closePath();
      shapes.push(hLeft);

      // 'H' Crossbar (Centered, Coral)
      const hBar = new THREE.Shape();
      hBar.moveTo(-1.6, -0.4);
      hBar.lineTo(-0.6, -0.4);
      hBar.lineTo(-0.6, 0.4);
      hBar.lineTo(-1.6, 0.4);
      hBar.closePath();
      shapes.push(hBar);

      // 'H' Right Stem
      const hRight = new THREE.Shape();
      hRight.moveTo(-0.6, -2.3);
      hRight.lineTo(0.2, -2.3);
      hRight.lineTo(0.2, 2.3);
      hRight.lineTo(-0.6, 2.3);
      hRight.closePath();
      shapes.push(hRight);

      // 'P' Left Stem
      const pStem = new THREE.Shape();
      pStem.moveTo(0.5, -2.3);
      pStem.lineTo(1.3, -2.3);
      pStem.lineTo(1.3, 2.3);
      pStem.lineTo(0.5, 2.3);
      pStem.closePath();
      shapes.push(pStem);

      // 'P' Upper Loop with Hole
      const pLoop = new THREE.Shape();
      pLoop.moveTo(1.3, 0.0);
      pLoop.lineTo(2.8, 0.0);
      pLoop.lineTo(2.8, 2.3);
      pLoop.lineTo(1.3, 2.3);
      pLoop.closePath();

      const pHole = new THREE.Path();
      pHole.moveTo(1.45, 0.65);
      pHole.lineTo(2.15, 0.65);
      pHole.lineTo(2.15, 1.7);
      pHole.lineTo(1.45, 1.7);
      pHole.closePath();
      pLoop.holes.push(pHole);
      shapes.push(pLoop);

      // High-End PBR Material: Machined Brushed Titanium Under Protective Coat
      const solidMat = new THREE.MeshPhysicalMaterial({
        color: 0xdedad2,
        metalness: 0.96,
        roughness: 0.19,
        clearcoat: 0.92,
        clearcoatRoughness: 0.05,
        reflectivity: 0.95,
        envMapIntensity: 1.6,
        normalMap: normTex,
        normalScale: new THREE.Vector2(0.04, 0.04),
        roughnessMap: roughTex,
        transparent: true,
        opacity: 1,
      });

      if ('anisotropy' in solidMat) {
        solidMat.anisotropy = 0.85;
        solidMat.anisotropyRotation = Math.PI / 4;
      }
      stateRef.current.solidMat = solidMat;

      const coralMat = new THREE.MeshPhysicalMaterial({
        color: 0xf0552d,
        metalness: 0.88,
        roughness: 0.22,
        clearcoat: 0.95,
        clearcoatRoughness: 0.05,
        reflectivity: 0.95,
        envMapIntensity: 1.6,
        emissive: 0xf0552d,
        emissiveIntensity: 0.28,
        transparent: true,
        opacity: 1,
      });
      stateRef.current.coralMat = coralMat;

      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xf0552d,
        wireframe: true,
        transparent: true,
        opacity: 0,
      });
      stateRef.current.wireMat = wireMat;

      // Diagonal Steel-Shield Shine Shader Extension
      const shineUniforms = {
        uShineProgress: { value: -99.0 },
        uShineColor: { value: new THREE.Color(0xb9bec5) },
        uShineStrength: { value: 0.0 },
        uModelTilt: { value: new THREE.Vector2(0, 0) },
      };
      stateRef.current.shineUniforms = shineUniforms;

      const applyShineShader = (mat) => {
        mat.onBeforeCompile = (shader) => {
          shader.uniforms.uShineProgress = shineUniforms.uShineProgress;
          shader.uniforms.uShineColor = shineUniforms.uShineColor;
          shader.uniforms.uShineStrength = shineUniforms.uShineStrength;
          shader.uniforms.uModelTilt = shineUniforms.uModelTilt;

          shader.vertexShader = `
            varying vec3 vModelPos;
            ${shader.vertexShader}
          `.replace(
            '#include <begin_vertex>',
            `
            #include <begin_vertex>
            vModelPos = position;
            `
          );

          shader.fragmentShader = `
            varying vec3 vModelPos;
            uniform float uShineProgress;
            uniform vec3 uShineColor;
            uniform float uShineStrength;
            uniform vec2 uModelTilt;
            ${shader.fragmentShader}
          `.replace(
            '#include <dithering_fragment>',
            `
            #include <dithering_fragment>
            float diag = (vModelPos.x * 0.7 + vModelPos.y * 1.0) * 0.28 + uModelTilt.x * 0.25 - uModelTilt.y * 0.2;
            float dist1 = abs(diag - uShineProgress);
            float band1 = smoothstep(0.32, 0.0, dist1);
            float dist2 = abs(diag - (uShineProgress - 0.15));
            float band2 = smoothstep(0.09, 0.0, dist2) * 0.8;
            vec3 viewD = normalize(vViewPosition);
            vec3 norm = normalize(vNormal);
            float fresnel = pow(1.0 - max(0.0, dot(viewD, norm)), 3.0) * 0.45;
            float shineFactor = clamp((band1 + band2 + fresnel * step(0.01, band1 + band2)) * uShineStrength, 0.0, 1.0);
            gl_FragColor.rgb = mix(gl_FragColor.rgb, uShineColor, shineFactor);
            `
          );
        };
      };

      applyShineShader(solidMat);
      applyShineShader(coralMat);

      const solidMeshes = [];
      const wireframeMeshes = [];

      shapes.forEach((s, idx) => {
        const geom = new THREE.ExtrudeGeometry(s, extrudeSettings);
        const isCrossbar = idx === 1;
        const mesh = new THREE.Mesh(geom, isCrossbar ? coralMat : solidMat);
        const wire = new THREE.Mesh(geom, wireMat);

        group.add(mesh);
        group.add(wire);

        solidMeshes.push(mesh);
        wireframeMeshes.push(wire);
      });

      // Orange accent cube positioned at gap between H and P
      const cubeGeom = new THREE.BoxGeometry(0.32, 0.32, 0.32);
      const accentCube = new THREE.Mesh(cubeGeom, coralMat);
      accentCube.position.set(0.35, 0, 0.35);
      group.add(accentCube);
      stateRef.current.accentCube = accentCube;

      // Center geometry around origin
      const initBox = new THREE.Box3().setFromObject(group);
      const centerPoint = new THREE.Vector3();
      initBox.getCenter(centerPoint);
      group.children.forEach((child) => {
        child.position.x -= centerPoint.x;
        child.position.y -= centerPoint.y;
        child.position.z -= centerPoint.z;
      });

      const finalBox = new THREE.Box3().setFromObject(group);
      const sphere = new THREE.Sphere();
      finalBox.getBoundingSphere(sphere);
      const sphereDiameter = sphere.radius * 2;
      stateRef.current.sphereDiameter = sphereDiameter;

      stateRef.current.solidMeshes = solidMeshes;
      stateRef.current.wireframeMeshes = wireframeMeshes;

      // Ambient Shimmer Sparkles
      const shimmerCount = 28;
      const shimmerGeom = new THREE.BufferGeometry();
      const shimmerPositions = new Float32Array(shimmerCount * 3);
      for (let i = 0; i < shimmerCount; i++) {
        const rad = 2.8 + Math.random() * 1.6;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI * 0.8;
        shimmerPositions[i * 3] = rad * Math.cos(theta) * Math.cos(phi);
        shimmerPositions[i * 3 + 1] = rad * Math.sin(phi);
        shimmerPositions[i * 3 + 2] = rad * Math.sin(theta) * Math.cos(phi);
      }
      shimmerGeom.setAttribute('position', new THREE.BufferAttribute(shimmerPositions, 3));
      const shimmerMat = new THREE.PointsMaterial({
        color: 0xf0552d,
        size: 0.08,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
      });
      const shimmerPoints = new THREE.Points(shimmerGeom, shimmerMat);
      scene.add(shimmerPoints);
      stateRef.current.shimmerPoints = shimmerPoints;

      // Click Burst Particles (36 Particles)
      const sparkCount = 36;
      const sparkGeom = new THREE.BufferGeometry();
      const sparkPositions = new Float32Array(sparkCount * 3);
      const sparkColors = new Float32Array(sparkCount * 3);
      const sparksData = [];

      for (let i = 0; i < sparkCount; i++) {
        sparkPositions[i * 3] = 0;
        sparkPositions[i * 3 + 1] = 0;
        sparkPositions[i * 3 + 2] = 0;

        const isWhite = Math.random() > 0.45;
        if (isWhite) {
          sparkColors[i * 3] = 1.0;
          sparkColors[i * 3 + 1] = 1.0;
          sparkColors[i * 3 + 2] = 1.0;
        } else {
          sparkColors[i * 3] = 0.94;
          sparkColors[i * 3 + 1] = 0.33;
          sparkColors[i * 3 + 2] = 0.18;
        }

        sparksData.push({
          vx: 0,
          vy: 0,
          vz: 0,
          life: 0,
          maxLife: 0.7,
          active: false,
        });
      }
      sparkGeom.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
      sparkGeom.setAttribute('color', new THREE.BufferAttribute(sparkColors, 3));

      const sparkMat = new THREE.PointsMaterial({
        size: 0.12,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });
      const sparksPoints = new THREE.Points(sparkGeom, sparkMat);
      scene.add(sparksPoints);
      stateRef.current.sparksPoints = sparksPoints;
      stateRef.current.sparks = sparksData;

      const isIntroDone = typeof window !== 'undefined' && Boolean(window.__introDone);
      if (isIntroDone) {
        initSlice4();
      } else {
        runSlice(initSlice4);
      }
    };

    // ── SLICE 4: Pre-warm Shaders, Initial Render & Fit ──
    const initSlice4 = () => {
      if (isDisposed) return;
      const { renderer, scene, camera, sphereDiameter } = stateRef.current;
      if (!renderer || !scene || !camera) return;

      applyProgress(stateRef.current.lastProgress);

      const initialMode =
        typeof document !== 'undefined'
          ? document.documentElement.getAttribute('data-mode') || 'dark'
          : 'dark';
      applyThemeColors(initialMode);

      // Camera Fitting Function
      const fitCamera = (w, h) => {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();

        const fovRad = (camera.fov * Math.PI) / 180;
        const distV = (sphereDiameter / 2) / Math.tan(fovRad / 2);
        const distH = (sphereDiameter / 2) / (Math.tan(fovRad / 2) * camera.aspect);
        const targetDist = Math.max(distV, distH) * 1.45;

        camera.position.set(0, 0, Math.max(12, Math.min(18, targetDist)));
        camera.lookAt(0, 0, 0);
        renderer.setSize(w, h);
      };

      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      fitCamera(w, h);

      // Pre-compile shaders in background so zero frame drop on reveal
      renderer.compile(scene, camera);
      renderer.render(scene, camera);
      renderer.domElement.style.opacity = '1';

      // Observers
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            stateRef.current.isVisible = entry.isIntersecting;
          });
        },
        { threshold: 0 }
      );
      io.observe(container);

      ro = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width: rw, height: rh } = entry.contentRect;
          if (rw > 0 && rh > 0) fitCamera(rw, rh);
        }
      });
      ro.observe(container);

      // Pointer event listeners
      const handlePointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / (rect.width || 1) - 0.5;
        const ny = (e.clientY - rect.top) / (rect.height || 1) - 0.5;

        stateRef.current.targetTiltX = -ny * ((8 * Math.PI) / 180);
        stateRef.current.targetTiltY = nx * ((8 * Math.PI) / 180);

        const { cursorLight } = stateRef.current;
        if (cursorLight) {
          cursorLight.position.x = nx * 5.0;
          cursorLight.position.y = -ny * 5.0;
        }
      };

      const handlePointerLeave = () => {
        stateRef.current.targetTiltX = 0;
        stateRef.current.targetTiltY = 0;
        const { cursorLight } = stateRef.current;
        if (cursorLight) {
          cursorLight.position.x = 0;
          cursorLight.position.y = 0;
        }
      };

      // Click rotation effect removed as requested (HP 3D mark does not rotate on click)
      container.addEventListener('pointermove', handlePointerMove, { passive: true });
      container.addEventListener('pointerleave', handlePointerLeave, { passive: true });

      stateRef.current.isInitialized = true;

      // Start animation loop if intro is already done or once signaled
      const startLoop = () => {
        if (renderer.domElement) {
          renderer.domElement.style.opacity = '1';
        }
        if (!animId) {
          runAnimationLoop();
        }
      };

      startLoop();
    };

    // ── MAIN ANIMATION LOOP (Paused until intro completes) ──
    const runAnimationLoop = () => {
      let baseTime = 0;
      let lastTime = performance.now();

      const animate = (now) => {
        animId = requestAnimationFrame(animate);
        stateRef.current.animId = animId;

        // Pause loop if off-screen, during programmatic smooth scroll, or theme wipe
        const isOffscreen = !stateRef.current.isVisible || (typeof window !== 'undefined' && window.scrollY > window.innerHeight * 3.2);
        if (isOffscreen || window.__isNavScrolling || window.__isThemeTransitioning) return;

        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        baseTime += dt;

        const state = stateRef.current;
        const { group, renderer, scene, camera, shineUniforms, coralMat, shimmerPoints, sparks, sparksPoints } = state;
        if (!renderer || !scene || !camera) return;

        // 1. Damped Lerp Pointer Tilt
        state.currentTiltX += (state.targetTiltX - state.currentTiltX) * 0.08;
        state.currentTiltY += (state.targetTiltY - state.currentTiltY) * 0.08;

        // 2. Scroll Rotation + Additive Tilt
        const rotY = state.lastProgress * Math.PI * 2 + state.currentTiltY;
        const rotX = Math.sin(state.lastProgress * Math.PI) * 0.2 + state.currentTiltX;

        if (group) {
          group.rotation.y = rotY;
          group.rotation.x = rotX;
          group.position.y = Math.sin(baseTime * 1.5) * 0.06;
        }

        // 4. Steel-Shield Shine Sweep
        if (shineUniforms) {
          const cyclePeriod = 3.5;
          const sweepDuration = 1.4;
          const cycleTime = baseTime % cyclePeriod;

          if (cycleTime < sweepDuration) {
            const t = cycleTime / sweepDuration;
            const tEase = t < 0.5 ? 4.0 * t * t * t : 1.0 - Math.pow(-2.0 * t + 2.0, 3.0) / 2.0;
            const baseSweep = -1.35 + tEase * 2.7;
            const scrollShift = (state.lastProgress - 0.5) * 0.4;
            const tiltShift = state.currentTiltX * 0.25;
            shineUniforms.uShineProgress.value = baseSweep + scrollShift + tiltShift;
            shineUniforms.uShineStrength.value = Math.sin(t * Math.PI) * 0.92;

            if (coralMat) {
              coralMat.emissiveIntensity = 0.28 + Math.sin(t * Math.PI) * 0.65;
            }
          } else {
            shineUniforms.uShineProgress.value = -99.0;
            shineUniforms.uShineStrength.value = 0.0;
            if (coralMat) coralMat.emissiveIntensity = 0.28;
          }
          shineUniforms.uModelTilt.value.set(state.currentTiltX, state.currentTiltY);

          state.currentShineColor.lerp(state.targetShineColor, Math.min(1.0, dt * 7.5));
          shineUniforms.uShineColor.value.copy(state.currentShineColor);
        }

        // 5. Click Emissive Pulse Decay
        if (coralMat && state.emissivePulse > 0.01) {
          coralMat.emissiveIntensity += state.emissivePulse;
          state.emissivePulse *= Math.pow(0.04, dt);
        }

        // 6. Update Spark Particles
        if (sparks && sparksPoints) {
          let activeSparksCount = 0;
          const posAttr = sparksPoints.geometry.attributes.position;
          const posArray = posAttr.array;

          for (let i = 0; i < sparks.length; i++) {
            const s = sparks[i];
            if (s.active) {
              s.life += dt;
              if (s.life >= s.maxLife) {
                s.active = false;
              } else {
                activeSparksCount++;
                posArray[i * 3] += s.vx * dt;
                posArray[i * 3 + 1] += s.vy * dt;
                posArray[i * 3 + 2] += s.vz * dt;
                s.vy -= 1.8 * dt;
                s.vx *= 0.96;
                s.vz *= 0.96;
              }
            }
          }
          if (activeSparksCount > 0) {
            posAttr.needsUpdate = true;
          } else if (sparksPoints.material.opacity > 0) {
            sparksPoints.material.opacity = 0;
          }
        }

        // 7. Ambient Shimmer Orbit & Twinkle
        if (shimmerPoints) {
          shimmerPoints.rotation.y = baseTime * 0.12;
          shimmerPoints.material.opacity = 0.45 + Math.sin(baseTime * 2.5) * 0.25;
        }

        renderer.render(scene, camera);
      };

      animate(performance.now());
    };

    // Kick off progressive slice 1
    initSlice1();

    // Cleanup on unmount
    return () => {
      isDisposed = true;
      if (animId) cancelAnimationFrame(animId);
      if (ro) ro.disconnect();
      if (io) io.disconnect();

      const { renderer, solidMat, coralMat, wireMat, solidMeshes, normTex, roughTex, envTexture } = state;
      if (renderer?.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer?.dispose();
      solidMat?.dispose();
      coralMat?.dispose();
      wireMat?.dispose();
      normTex?.dispose();
      roughTex?.dispose();
      envTexture?.dispose();
      solidMeshes.forEach((m) => m?.geometry?.dispose());
    };
  }, [isMobile]);

  if (isMobile) {
    return (
      <div
        className={`w-56 h-56 flex items-center justify-center pointer-events-none select-none transition-opacity duration-500 ${
          currentBeat === 1 ? 'opacity-100' : 'opacity-15'
        }`}
      >
        <span className="font-mono text-xs uppercase tracking-widest text-[#8A8880]">
          HP // 3D MARK ACTIVE
        </span>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full min-h-[300px] flex items-center justify-center cursor-grab active:cursor-grabbing select-none relative"
      style={{ touchAction: 'none' }}
    />
  );
});

HeroMonogramCanvas.displayName = 'HeroMonogramCanvas';

export default React.memo(HeroMonogramCanvas);
