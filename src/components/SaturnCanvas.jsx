import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const SaturnCanvas = () => {
  const containerRef = useRef(null);
  const [prefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const isPointerFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.25, isMobile ? 7.8 : 7.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Soft directional lighting & controlled highlights for black 3D sphere
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xe6e4de, 2.2);
    keyLight.position.set(4.5, 4.0, 4.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x8a8880, 0.7);
    fillLight.position.set(-4.5, -2.0, 2.5);
    scene.add(fillLight);

    const coralRimLight = new THREE.DirectionalLight(0xf0552d, 1.35);
    coralRimLight.position.set(-3.5, 2.5, -4.0);
    scene.add(coralRimLight);

    // Orbital Group (Saturn-like axial inclination)
    const orbitalGroup = new THREE.Group();
    orbitalGroup.rotation.z = THREE.MathUtils.degToRad(-24);
    scene.add(orbitalGroup);

    // Deep Black Abstract 3D Sphere
    const sphereSegments = isMobile ? 36 : 64;
    const sphereGeo = new THREE.SphereGeometry(1.18, sphereSegments, sphereSegments);
    const sphereMat = new THREE.MeshPhysicalMaterial({
      color: 0x0d0d0a,
      roughness: 0.32,
      metalness: 0.72,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    orbitalGroup.add(sphereMesh);

    // Subtle charcoal rim halo to separate sphere from black background
    const haloGeo = new THREE.SphereGeometry(1.205, sphereSegments, sphereSegments);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x3a3934,
      transparent: true,
      opacity: 0.16,
      side: THREE.BackSide,
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    orbitalGroup.add(haloMesh);

    // Single clean sphere (extra right-inclined rings removed)
    const ringConfigs = [];

    const ringMeshes = ringConfigs.map((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 12, isMobile ? 72 : 120);
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = cfg.tiltX;
      mesh.rotation.y = cfg.tiltY;
      orbitalGroup.add(mesh);
      return { mesh, geo, mat, speed: cfg.speed };
    });

    // Restrained Starfield
    const starCount = isMobile ? 60 : 120;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 18;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      starPositions[i * 3 + 2] = -3 - Math.random() * 10;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x8a8880,
      size: 0.03,
      transparent: true,
      opacity: 0.4,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Pointer parallax state (desktop only)
    let targetParallaxX = 0;
    let targetParallaxY = 0;
    let currentParallaxX = 0;
    let currentParallaxY = 0;

    const handlePointerMove = (e) => {
      if (!isPointerFine || isMobile || prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / (rect.width || 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / (rect.height || 1) - 0.5) * 2;
      targetParallaxX = nx * 0.14;
      targetParallaxY = ny * 0.1;
    };

    const handlePointerLeave = () => {
      targetParallaxX = 0;
      targetParallaxY = 0;
    };

    if (isPointerFine && !isMobile && !prefersReducedMotion) {
      container.addEventListener('pointermove', handlePointerMove, { passive: true });
      container.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    let isVisible = true;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    let animId = null;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      animId = requestAnimationFrame(renderFrame);
      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      if (!prefersReducedMotion) {
        sphereMesh.rotation.y = elapsed * 0.12;
        ringMeshes.forEach((r) => {
          r.mesh.rotation.z = elapsed * r.speed;
        });
        orbitalGroup.position.y = Math.sin(elapsed * 0.7) * 0.05;
        stars.rotation.y = elapsed * 0.006;

        currentParallaxX += (targetParallaxX - currentParallaxX) * 0.06;
        currentParallaxY += (targetParallaxY - currentParallaxY) * 0.06;
        orbitalGroup.rotation.y = currentParallaxX;
        orbitalGroup.rotation.x = currentParallaxY * 0.6;
      }

      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      renderFrame();
    }

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      io.disconnect();
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);

      sphereGeo.dispose();
      sphereMat.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      ringMeshes.forEach((r) => {
        r.geo.dispose();
        r.mat.dispose();
      });
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[280px] sm:h-[340px] lg:h-full min-h-[320px] lg:min-h-[420px] flex items-center justify-center overflow-hidden"
      aria-label="Interactive 3D orbital sphere"
    />
  );
};

export default React.memo(SaturnCanvas);
