// LexiCube 3D - Interactive Three.js Scene + 3D Hangman-Style "LexiBot Balloon Guardian"
// Includes graceful Canvas 2D pseudo-3D fallback if Three.js CDN is unreachable offline.

window.Scene3D = (function () {
  let bgRenderer, bgScene, bgCamera, bgCubes = [];
  let botRenderer, botScene, botCamera, botGroup, balloons = [], particles = [];
  let livesRemaining = 5;
  let maxLives = 5;
  let mood = "idle"; // 'idle' | 'happy' | 'hurt' | 'win' | 'lose'
  let moodTimer = 0;
  let mouseX = 0, mouseY = 0;
  let useFallback = false;
  let fallbackBgCanvas, fallbackBotCanvas;
  let clockStart = performance.now();

  const BALLOON_COLORS = [0x22c55e, 0x38bdf8, 0xf59e0b, 0xa855f7, 0xf43f5e, 0xfacc15];
  const BALLOON_HEX = ["#22c55e", "#38bdf8", "#f59e0b", "#a855f7", "#f43f5e", "#facc15"];

  function init() {
    window.addEventListener("mousemove", (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    if (typeof window.THREE !== "undefined") {
      try {
        initThreeBackground();
        initThreeGuardian();
        window.addEventListener("resize", onResize);
        requestAnimationFrame(animateThree);
        return;
      } catch (err) {
        console.warn("WebGL fallback activated:", err);
      }
    }

    useFallback = true;
    initFallback();
    requestAnimationFrame(animateFallback);
  }

  function initThreeBackground() {
    const container = document.getElementById("bg-3d-container");
    if (!container) return;

    bgScene = new THREE.Scene();
    bgCamera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
    bgCamera.position.set(0, 0, 22);

    bgRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    bgRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    bgRenderer.setSize(window.innerWidth, window.innerHeight);
    container.innerHTML = "";
    container.appendChild(bgRenderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.72);
    bgScene.add(ambient);

    const dirLight1 = new THREE.DirectionalLight(0x38bdf8, 1.15);
    dirLight1.position.set(12, 18, 15);
    bgScene.add(dirLight1);

    const dirLight2 = new THREE.PointLight(0xa855f7, 1.2, 60);
    dirLight2.position.set(-14, -10, 12);
    bgScene.add(dirLight2);

    const palette = [0x22c55e, 0xf59e0b, 0x6366f1, 0xec4899, 0x06b6d4, 0x8b5cf6];
    const boxGeo = new THREE.BoxGeometry(1.35, 1.35, 1.35);
    const octGeo = new THREE.OctahedronGeometry(0.95, 0);

    for (let i = 0; i < 28; i++) {
      const isOct = i % 4 === 0;
      const mat = new THREE.MeshStandardMaterial({
        color: palette[i % palette.length],
        roughness: 0.25,
        metalness: 0.35,
        transparent: true,
        opacity: 0.32
      });
      const mesh = new THREE.Mesh(isOct ? octGeo : boxGeo, mat);
      const side = i % 2 === 0 ? -1 : 1;
      mesh.position.set(
        side * (7 + Math.random() * 14),
        (Math.random() - 0.5) * 22,
        -4 - Math.random() * 18
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      mesh.userData = {
        baseY: mesh.position.y,
        speed: 0.4 + Math.random() * 0.7,
        rotX: (Math.random() - 0.5) * 0.014,
        rotY: (Math.random() - 0.5) * 0.018,
        phase: Math.random() * Math.PI * 2
      };
      bgScene.add(mesh);
      bgCubes.push(mesh);
    }
  }

  function initThreeGuardian() {
    const container = document.getElementById("guardian-3d-stage");
    if (!container) return;

    const w = container.clientWidth || 260;
    const h = container.clientHeight || 270;

    botScene = new THREE.Scene();
    botCamera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    botCamera.position.set(0, 0.5, 10.2);

    botRenderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    botRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    botRenderer.setSize(w, h);
    container.innerHTML = "";
    container.appendChild(botRenderer.domElement);

    const amb = new THREE.AmbientLight(0xffffff, 0.85);
    botScene.add(amb);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(5, 9, 8);
    botScene.add(keyLight);

    const rimLight = new THREE.PointLight(0x38bdf8, 1.3, 25);
    rimLight.position.set(-5, 3, 5);
    botScene.add(rimLight);

    // Energy portal ring at bottom (danger zone like Hangman platform!)
    const torusGeo = new THREE.TorusGeometry(2.0, 0.11, 16, 48);
    const torusMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.65,
      roughness: 0.2
    });
    const portal = new THREE.Mesh(torusGeo, torusMat);
    portal.rotation.x = Math.PI / 2;
    portal.position.y = -3.05;
    botScene.add(portal);
    botScene.userData.portal = portal;

    // Build LexiBot 3D Character
    botGroup = new THREE.Group();

    // Body (rounded-feel beveled cube stack)
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.22,
      metalness: 0.35
    });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.35, 1.15), bodyMat);
    torso.position.y = -0.75;
    botGroup.add(torso);

    // Chest Core (glows with mood)
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x22c55e,
      emissiveIntensity: 0.8
    });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), coreMat);
    core.position.set(0, -0.72, 0.62);
    botGroup.add(core);
    botGroup.userData.core = core;

    // Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.35, 1.35), bodyMat);
    head.position.y = 0.78;
    botGroup.add(head);

    // Visor screen
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.1,
      metalness: 0.6
    });
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.78, 0.12), visorMat);
    visor.position.set(0, 0.8, 0.66);
    botGroup.add(visor);

    // Glowing Eyes
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.0
    });
    const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.08), eyeMat);
    leftEye.position.set(-0.34, 0.83, 0.73);
    const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.08), eyeMat);
    rightEye.position.set(0.34, 0.83, 0.73);
    botGroup.add(leftEye, rightEye);
    botGroup.userData.eyeMat = eyeMat;
    botGroup.userData.leftEye = leftEye;
    botGroup.userData.rightEye = rightEye;

    // Arms
    const armGeo = new THREE.BoxGeometry(0.34, 0.95, 0.34);
    const armMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3 });
    const leftArm = new THREE.Mesh(armGeo, armMat);
    leftArm.position.set(-1.05, -0.68, 0);
    const rightArm = new THREE.Mesh(armGeo, armMat);
    rightArm.position.set(1.05, -0.68, 0);
    botGroup.add(leftArm, rightArm);
    botGroup.userData.leftArm = leftArm;
    botGroup.userData.rightArm = rightArm;

    // Legs
    const legGeo = new THREE.BoxGeometry(0.4, 0.72, 0.42);
    const leftLeg = new THREE.Mesh(legGeo, armMat);
    leftLeg.position.set(-0.42, -1.72, 0);
    const rightLeg = new THREE.Mesh(legGeo, armMat);
    rightLeg.position.set(0.42, -1.72, 0);
    botGroup.add(leftLeg, rightLeg);

    // Antenna
    const antStick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.45), armMat);
    antStick.position.set(0, 1.65, 0);
    const antBulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), coreMat);
    antBulb.position.set(0, 1.92, 0);
    botGroup.add(antStick, antBulb);

    botScene.add(botGroup);
    rebuildBalloons(5, 5);
  }

  function rebuildBalloons(remaining, total) {
    livesRemaining = remaining;
    maxLives = total;
    if (useFallback || !botGroup) return;

    balloons.forEach((b) => {
      botGroup.remove(b.group);
    });
    balloons = [];

    const count = Math.max(total, 5);
    for (let i = 0; i < count; i++) {
      const grp = new THREE.Group();
      const spreadAngle = ((i - (count - 1) / 2) / Math.max(count - 1, 1)) * 1.35;
      const bx = Math.sin(spreadAngle) * 1.75;
      const by = 2.65 + Math.cos(spreadAngle) * 0.45 + (i % 2) * 0.22;
      const bz = (i % 2 === 0 ? -0.25 : 0.22);

      const sphereGeo = new THREE.SphereGeometry(0.46, 20, 20);
      sphereGeo.scale(1, 1.18, 1);
      const color = BALLOON_COLORS[i % BALLOON_COLORS.length];
      const sphereMat = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.16,
        metalness: 0.15,
        emissive: color,
        emissiveIntensity: 0.18
      });
      const balloonMesh = new THREE.Mesh(sphereGeo, sphereMat);
      balloonMesh.position.set(bx, by, bz);
      grp.add(balloonMesh);

      // Balloon string connecting to bot antenna
      const points = [new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(bx, by - 0.45, bz)];
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.7 });
      const rope = new THREE.Line(lineGeo, lineMat);
      grp.add(rope);

      grp.visible = i < remaining;
      botGroup.add(grp);
      balloons.push({ group: grp, mesh: balloonMesh, basePos: { x: bx, y: by, z: bz }, color });
    }
    updateBotColors();
  }

  function spawnBurst(colorHex, yOffset = 1.6) {
    if (useFallback || !botScene) return;
    const geo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.6
      });
      const p = new THREE.Mesh(geo, mat);
      p.position.set(
        (Math.random() - 0.5) * 1.4,
        yOffset + (Math.random() - 0.5) * 0.8,
        (Math.random() - 0.5) * 1.0
      );
      p.userData = {
        vx: (Math.random() - 0.5) * 0.16,
        vy: 0.05 + Math.random() * 0.14,
        vz: (Math.random() - 0.5) * 0.16,
        life: 1.0
      };
      botScene.add(p);
      particles.push(p);
    }
  }

  function updateBotColors() {
    if (useFallback || !botGroup) return;
    const eyeMat = botGroup.userData.eyeMat;
    const core = botGroup.userData.core;
    const portal = botScene.userData.portal;

    let statusColor = 0x38bdf8;
    if (mood === "win") statusColor = 0x22c55e;
    else if (livesRemaining <= 1 || mood === "lose") statusColor = 0xef4444;
    else if (livesRemaining === 2) statusColor = 0xf59e0b;

    eyeMat.color.setHex(statusColor);
    eyeMat.emissive.setHex(statusColor);
    core.material.color.setHex(statusColor);
    core.material.emissive.setHex(statusColor);
    if (portal) {
      portal.material.color.setHex(livesRemaining <= 2 ? 0xef4444 : 0x6366f1);
      portal.material.emissive.setHex(livesRemaining <= 2 ? 0xdc2626 : 0x4f46e5);
    }
  }

  function animateThree(now) {
    requestAnimationFrame(animateThree);
    const t = (now - clockStart) * 0.001;

    if (bgRenderer && bgScene && bgCamera) {
      bgCamera.position.x += (mouseX * 1.8 - bgCamera.position.x) * 0.04;
      bgCamera.position.y += (-mouseY * 1.4 - bgCamera.position.y) * 0.04;
      bgCamera.lookAt(0, 0, 0);

      for (let i = 0; i < bgCubes.length; i++) {
        const c = bgCubes[i];
        c.rotation.x += c.userData.rotX;
        c.rotation.y += c.userData.rotY;
        c.position.y = c.userData.baseY + Math.sin(t * c.userData.speed + c.userData.phase) * 0.9;
      }
      bgRenderer.render(bgScene, bgCamera);
    }

    if (botRenderer && botScene && botCamera && botGroup) {
      // Height depends on remaining lives (Hangman drop tension!)
      const ratio = maxLives > 0 ? livesRemaining / maxLives : 0;
      const targetY = mood === "lose" ? -1.45 : -1.05 + ratio * 1.35;
      const bob = Math.sin(t * 2.6) * 0.16;
      botGroup.position.y += (targetY + bob - botGroup.position.y) * 0.08;

      if (moodTimer > 0) {
        moodTimer -= 0.016;
        if (moodTimer <= 0 && mood !== "win" && mood !== "lose") {
          mood = "idle";
          updateBotColors();
        }
      }

      if (mood === "win") {
        botGroup.rotation.y += 0.09;
        botGroup.userData.leftArm.rotation.z = -2.3 + Math.sin(t * 10) * 0.25;
        botGroup.userData.rightArm.rotation.z = 2.3 - Math.sin(t * 10) * 0.25;
      } else if (mood === "hurt") {
        botGroup.rotation.z = Math.sin(t * 28) * 0.22;
        botGroup.rotation.y += (mouseX * 0.4 - botGroup.rotation.y) * 0.1;
      } else if (mood === "happy") {
        botGroup.rotation.y += 0.14;
        botGroup.userData.leftArm.rotation.z = -1.9;
        botGroup.userData.rightArm.rotation.z = 1.9;
      } else if (mood === "lose") {
        botGroup.rotation.z += (0.38 - botGroup.rotation.z) * 0.08;
        botGroup.rotation.x += (0.28 - botGroup.rotation.x) * 0.08;
      } else {
        botGroup.rotation.z += (0 - botGroup.rotation.z) * 0.1;
        botGroup.rotation.x += (mouseY * 0.15 - botGroup.rotation.x) * 0.08;
        botGroup.rotation.y += (mouseX * 0.45 + Math.sin(t * 1.1) * 0.18 - botGroup.rotation.y) * 0.08;
        botGroup.userData.leftArm.rotation.z = Math.sin(t * 2.2) * 0.18 - 0.15;
        botGroup.userData.rightArm.rotation.z = -Math.sin(t * 2.2) * 0.18 + 0.15;
      }

      // Animate balloons gently swaying
      balloons.forEach((b, idx) => {
        if (b.group.visible) {
          b.mesh.position.y = b.basePos.y + Math.sin(t * 2.4 + idx) * 0.08;
        }
      });

      // Portal pulse
      if (botScene.userData.portal) {
        botScene.userData.portal.rotation.z = t * 0.9;
        const s = 1 + Math.sin(t * 3.5) * 0.05;
        botScene.userData.portal.scale.set(s, s, 1);
      }

      // Update burst particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.position.x += p.userData.vx;
        p.position.y += p.userData.vy;
        p.position.z += p.userData.vz;
        p.userData.vy -= 0.005;
        p.rotation.x += 0.12;
        p.rotation.y += 0.12;
        p.userData.life -= 0.025;
        p.scale.setScalar(Math.max(0.01, p.userData.life));
        if (p.userData.life <= 0) {
          botScene.remove(p);
          particles.splice(i, 1);
        }
      }

      botRenderer.render(botScene, botCamera);
    }
  }

  function onResize() {
    if (bgRenderer && bgCamera) {
      bgCamera.aspect = window.innerWidth / window.innerHeight;
      bgCamera.updateProjectionMatrix();
      bgRenderer.setSize(window.innerWidth, window.innerHeight);
    }
    const container = document.getElementById("guardian-3d-stage");
    if (botRenderer && botCamera && container) {
      const w = container.clientWidth || 260;
      const h = container.clientHeight || 270;
      botCamera.aspect = w / h;
      botCamera.updateProjectionMatrix();
      botRenderer.setSize(w, h);
    }
  }

  // Offline / Non-WebGL Canvas Fallback so 3D visual never breaks
  function initFallback() {
    const bgCont = document.getElementById("bg-3d-container");
    if (bgCont) {
      fallbackBgCanvas = document.createElement("canvas");
      fallbackBgCanvas.width = window.innerWidth;
      fallbackBgCanvas.height = window.innerHeight;
      bgCont.innerHTML = "";
      bgCont.appendChild(fallbackBgCanvas);
    }
    const botCont = document.getElementById("guardian-3d-stage");
    if (botCont) {
      fallbackBotCanvas = document.createElement("canvas");
      fallbackBotCanvas.width = 260;
      fallbackBotCanvas.height = 260;
      botCont.innerHTML = "";
      botCont.appendChild(fallbackBotCanvas);
    }
  }

  function animateFallback(now) {
    requestAnimationFrame(animateFallback);
    const t = (now - clockStart) * 0.001;
    if (fallbackBotCanvas) {
      const ctx = fallbackBotCanvas.getContext("2d");
      ctx.clearRect(0, 0, 260, 260);
      const bob = Math.sin(t * 2.5) * 6;
      const drop = (maxLives - livesRemaining) * 14;

      // Portal
      ctx.save();
      ctx.strokeStyle = livesRemaining <= 2 ? "#ef4444" : "#6366f1";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(130, 232, 68, 14, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Balloons
      for (let i = 0; i < livesRemaining; i++) {
        const bx = 75 + i * 27;
        const by = 48 + drop * 0.5 + bob + (i % 2) * 8;
        ctx.strokeStyle = "rgba(203,213,225,0.7)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(130, 108 + drop + bob);
        ctx.lineTo(bx, by + 16);
        ctx.stroke();

        ctx.fillStyle = BALLOON_HEX[i % BALLOON_HEX.length];
        ctx.beginPath();
        ctx.ellipse(bx, by, 14, 17, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Robot
      const ry = 112 + drop + bob;
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(98, ry, 64, 46);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(106, ry + 8, 48, 26);
      ctx.fillStyle = mood === "win" ? "#22c55e" : livesRemaining <= 1 ? "#ef4444" : "#38bdf8";
      ctx.fillRect(114, ry + 15, 10, 10);
      ctx.fillRect(136, ry + 15, 10, 10);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(104, ry + 50, 52, 42);
      ctx.restore();
    }
  }

  return {
    init,
    setLives(remaining, total = 5) {
      const lostLife = remaining < livesRemaining;
      const gainedLife = remaining > livesRemaining;
      rebuildBalloons(remaining, total);
      if (lostLife) {
        mood = remaining <= 0 ? "lose" : "hurt";
        moodTimer = 1.1;
        spawnBurst(0xf43f5e, 2.2);
      } else if (gainedLife) {
        mood = "happy";
        moodTimer = 1.2;
        spawnBurst(0xfacc15, 2.2);
      }
      updateBotColors();
    },
    celebrateRow() {
      mood = "happy";
      moodTimer = 0.9;
      spawnBurst(0x22c55e, 1.2);
      updateBotColors();
    },
    triggerWin() {
      mood = "win";
      moodTimer = 999;
      spawnBurst(0x22c55e, 1.8);
      spawnBurst(0xfacc15, 2.4);
      spawnBurst(0x38bdf8, 1.5);
      updateBotColors();
    },
    triggerLose() {
      mood = "lose";
      moodTimer = 999;
      spawnBurst(0xef4444, 0.8);
      updateBotColors();
    },
    resetRound(total = 5) {
      mood = "idle";
      moodTimer = 0;
      if (botGroup) {
        botGroup.rotation.set(0, 0, 0);
      }
      rebuildBalloons(total, total);
    }
  };
})();
