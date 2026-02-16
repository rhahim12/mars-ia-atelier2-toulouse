import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function MarsBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    // --- 1. CONFIGURATION DE BASE ---
    const scene = new THREE.Scene();
    
    // Caméra
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 8;

    // Rendu
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true // Important pour laisser passer la couleur de fond si besoin
    });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Attacher le canvas au DOM (via la ref React, pas document.body)
    if (mountRef.current) {
      mountRef.current.appendChild(renderer.domElement);
    }

    // --- 2. FOND ANIMÉ (SHADER) ---
    const bgVertex = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
      }
    `;

    const bgFragment = `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        // Couleurs MarsIA : Noir profond vers Violet/Bleu sombre
        vec3 color1 = vec3(0.02, 0.02, 0.05); // Noir bleuté
        vec3 color2 = vec3(0.15, 0.05, 0.3);  // Violet sombre

        float wave = sin(vUv.y * 4.0 + uTime * 0.2) * 0.1;
        vec3 color = mix(color1, color2, vUv.y + wave);
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const bgMaterial = new THREE.ShaderMaterial({
      vertexShader: bgVertex,
      fragmentShader: bgFragment,
      uniforms: { uTime: { value: 0 } },
      depthWrite: false
    });

    const bg = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), bgMaterial);
    bg.position.z = -10;
    scene.add(bg);

    // --- 3. PARTICULES NEURONALES ---
    const neuralCount = 200;
    const neuralGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(neuralCount * 3);
    
    for (let i = 0; i < neuralCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 4;
    }

    neuralGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const neuralMaterial = new THREE.PointsMaterial({
      color: 0x00f2ff, // Cyan MarsIA
      size: 0.04,
      transparent: true,
      opacity: 0.6
    });

    const neuralPoints = new THREE.Points(neuralGeometry, neuralMaterial);
    scene.add(neuralPoints);

    // --- 4. FLUX DE DONNÉES (LIGNES COURBES) ---
    // Création d'une courbe douce
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6, -2, 0),
      new THREE.Vector3(-2, 2, 1),
      new THREE.Vector3(3, -1, -1),
      new THREE.Vector3(6, 1, 0)
    ]);
    
    const points = curve.getPoints(100);
    const streamGeometry = new THREE.BufferGeometry().setFromPoints(points);
    const streamMaterial = new THREE.LineBasicMaterial({
      color: 0xa855f7, // Violet MarsIA
      transparent: true,
      opacity: 0.3
    });
    
    const stream = new THREE.Line(streamGeometry, streamMaterial);
    scene.add(stream);

    // --- 5. ANIMATION LOOP ---
    const clock = new THREE.Clock();
    let animationId;

    const animate = () => {
      const time = clock.getElapsedTime();

      // Update Shader time
      bgMaterial.uniforms.uTime.value = time;

      // Rotation douce des particules
      neuralPoints.rotation.y = Math.sin(time * 0.1) * 0.1;
      neuralPoints.rotation.x = Math.cos(time * 0.05) * 0.05;

      // Mouvement organique de la ligne
      stream.position.y = Math.sin(time * 0.2) * 0.2;
      stream.rotation.z = Math.sin(time * 0.1) * 0.05;

      renderer.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    };
    
    animate();

    // --- 6. GESTION DU RESIZE ---
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // --- 7. CLEANUP (IMPORTANT EN REACT) ---
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationId);
      
      // Nettoyage de la mémoire Three.js
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      neuralGeometry.dispose();
      neuralMaterial.dispose();
      bgMaterial.dispose();
      streamGeometry.dispose();
      streamMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={mountRef} 
      className="absolute inset-0 z-0 overflow-hidden pointer-events-none"
      style={{ background: '#050505' }} // Fallback color
    />
  );
}